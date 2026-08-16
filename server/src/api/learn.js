const express = require('express');
const router = express.Router();
const { sqlGet, sqlRun } = require('../models/database');

function safeJsonParse(str, fallback) {
  try {
    return JSON.parse(str || '[]');
  } catch {
    return fallback || [];
  }
}

// 获取全部学习路径（可选 ?level=beginner|intermediate|advanced 只返回单级）
router.get('/paths', (req, res) => {
  const stylesData = req.app.locals.stylesData;
  const { level } = req.query;

  const paths = stylesData.styles
    .filter(s => s.learningPath && (level ? s.learningPath[level] : true))
    .map(s => {
      if (level) {
        const steps = s.learningPath[level] || [];
        return {
          styleId: s.id,
          styleName: s.name,
          level,
          totalSteps: steps.length,
          path: steps
        };
      }
      return {
        styleId: s.id,
        styleName: s.name,
        levels: Object.entries(s.learningPath).map(([lv, steps]) => ({
          level: lv,
          totalSteps: steps.length,
          path: steps
        }))
      };
    });

  res.json({
    total: paths.length,
    ...(level ? { level } : {}),
    paths
  });
});

// 获取学习路径
router.get('/path/:styleId', (req, res) => {
  const stylesData = req.app.locals.stylesData;
  const { level = 'beginner' } = req.query;

  const style = stylesData.styles.find(s => s.id === req.params.styleId);
  if (!style) {
    return res.status(404).json({ error: { message: '艺术风格不存在' } });
  }

  const learningPath = style.learningPath[level] || [];
  res.json({
    styleId: style.id,
    styleName: style.name,
    level,
    path: learningPath
  });
});

// 获取AI学习建议
router.get('/advice/:styleId', async (req, res) => {
  const stylesData = req.app.locals.stylesData;
  const { level = 'beginner', userId } = req.query;

  const style = stylesData.styles.find(s => s.id === req.params.styleId);
  if (!style) {
    return res.status(404).json({ error: { message: '艺术风格不存在' } });
  }

  // 调用AI生成学习建议
  try {
    const advice = await generateAIAdvice(style.name, level, style.features);
    res.json({
      styleId: style.id,
      advice
    });
  } catch (error) {
    // 降级：返回预设建议
    const defaultAdvice = getDefaultAdvice(style, level);
    res.json({
      styleId: style.id,
      advice: defaultAdvice,
      fallback: true
    });
  }
});

// 获取学习进度
router.get('/progress/:styleId', async (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: { message: '缺少用户ID' } });
  }

  try {
    const row = await sqlGet(
      'SELECT * FROM learning_progress WHERE user_id = ? AND style_id = ?',
      [userId, req.params.styleId]
    );

    if (!row) {
      return res.json({ progress: null });
    }

    res.json({
      progress: {
        styleId: row.style_id,
        level: row.level,
        currentStep: row.current_step,
        completedSteps: safeJsonParse(row.completed_steps),
        startedAt: row.started_at,
        lastPracticedAt: row.last_practiced_at
      }
    });
  } catch (err) {
    console.error('查询学习进度失败:', err);
    res.status(500).json({ error: { message: '查询失败' } });
  }
});

// 更新学习进度
router.post('/progress/:styleId', async (req, res) => {
  const { userId, level, stepIndex } = req.body;

  if (!userId || !level) {
    return res.status(400).json({ error: { message: '缺少必要参数' } });
  }

  const styleId = req.params.styleId;

  try {
    const row = await sqlGet(
      'SELECT * FROM learning_progress WHERE user_id = ? AND style_id = ? AND level = ?',
      [userId, styleId, level]
    );

    if (row) {
      const completedSteps = safeJsonParse(row.completed_steps);
      if (!completedSteps.includes(stepIndex)) {
        completedSteps.push(stepIndex);
      }

      await sqlRun(
        `UPDATE learning_progress
         SET current_step = ?, completed_steps = ?, last_practiced_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [stepIndex, JSON.stringify(completedSteps), row.id]
      );
      res.json({ success: true });
    } else {
      await sqlRun(
        `INSERT INTO learning_progress (user_id, style_id, level, current_step, completed_steps)
         VALUES (?, ?, ?, ?, ?)`,
        [userId, styleId, level, stepIndex, JSON.stringify([stepIndex])]
      );
      res.json({ success: true });
    }
  } catch (err) {
    console.error('更新学习进度失败:', err);
    res.status(500).json({ error: { message: '更新失败' } });
  }
});

// AI 生成学习建议
async function generateAIAdvice(styleName, level, features) {
  const axios = require('axios');

  const prompt = `作为一个专业的美术教育专家，请为${level === 'beginner' ? '初学者' : level === 'intermediate' ? '进阶学习者' : '高级学习者'}提供关于${styleName}的学习建议。
${styleName}的特点包括：${features.join('、')}。
请给出3-5条具体、实用的学习建议，每条建议都应该详细且可执行。`;

  try {
    const response = await axios.post(
      'https://api.moonshot.cn/v1/chat/completions',
      {
        model: 'moonshot-v1-8k',
        messages: [
          {
            role: 'system',
            content: '你是一个专业的美术教育专家，擅长为学生制定学习计划。'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 800
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.KIMI_API_KEY}`
        }
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('AI 生成学习建议失败:', error);
    throw error;
  }
}

// 默认学习建议
function getDefaultAdvice(style, level) {
  const advices = {
    impressionism: {
      beginner: '1. 先学习印象派的光影理论基础\n2. 练习户外快速写生\n3. 专注色彩搭配和光线表现',
      intermediate: '1. 深入研究莫奈、雷诺阿等大师技法\n2. 尝试不同的光线条件下的创作\n3. 练习笔触的即兴表现',
      advanced: '1. 形成个人独特的印象派风格\n2. 探索印象派与其他艺术风格的融合\n3. 进行大型创作项目的规划'
    },
    postimpressionism: {
      beginner: '1. 了解后印象派的历史背景\n2. 分析梵高、塞尚、高更的作品特点\n3. 练习基础色彩理论',
      intermediate: '1. 深入研究梵高的表现主义技法\n2. 练习塞尚的结构性素描\n3. 探索高更的装饰性色彩',
      advanced: '1. 形成个人艺术风格\n2. 进行跨文化艺术探索\n3. 创作系列性作品'
    }
  };

  return advices[style.id]?.[level] || `针对${style.name}的${level}阶段学习建议：基础理论学习、技法练习、作品分析、创作实践。`;
}

module.exports = router;
