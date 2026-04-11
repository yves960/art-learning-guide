// api/learn.js
const express = require('express');
const router = express.Router();
const { getDatabase } = require('../models/database');

function safeJsonParse(str, fallback) {
  try {
    return JSON.parse(str || '[]');
  } catch {
    return fallback || [];
  }
}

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
router.get('/progress/:styleId', (req, res) => {
  const db = getDatabase();
  const userId = req.query.userId;

  if (!userId) {
    return res.status(400).json({ error: { message: '缺少用户ID' } });
  }

  db.get(
    'SELECT * FROM learning_progress WHERE user_id = ? AND style_id = ?',
    [userId, req.params.styleId],
    (err, row) => {
      if (err) {
        console.error('查询学习进度失败:', err);
        return res.status(500).json({ error: { message: '查询失败' } });
      }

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
    }
  );
});

// 更新学习进度
router.post('/progress/:styleId', (req, res) => {
  const db = getDatabase();
  const { userId, level, stepIndex } = req.body;

  if (!userId || !level) {
    return res.status(400).json({ error: { message: '缺少必要参数' } });
  }

  const styleId = req.params.styleId;

  // 查找或创建进度记录
  db.get(
    'SELECT * FROM learning_progress WHERE user_id = ? AND style_id = ? AND level = ?',
    [userId, styleId, level],
    (err, row) => {
      if (err) {
        console.error('查询学习进度失败:', err);
        return res.status(500).json({ error: { message: '查询失败' } });
      }

      if (row) {
        const completedSteps = safeJsonParse(row.completed_steps);
        if (!completedSteps.includes(stepIndex)) {
          completedSteps.push(stepIndex);
        }

        db.run(
          `UPDATE learning_progress
           SET current_step = ?, completed_steps = ?, last_practiced_at = CURRENT_TIMESTAMP
           WHERE id = ?`,
          [stepIndex, JSON.stringify(completedSteps), row.id],
          function(err) {
            if (err) {
              console.error('更新学习进度失败:', err);
              return res.status(500).json({ error: { message: '更新失败' } });
            }
            res.json({ success: true });
          }
        );
      } else {
        // 创建新进度记录
        db.run(
          `INSERT INTO learning_progress (user_id, style_id, level, current_step, completed_steps)
           VALUES (?, ?, ?, ?, ?)`,
          [userId, styleId, level, stepIndex, JSON.stringify([stepIndex])],
          function(err) {
            if (err) {
              console.error('创建学习进度失败:', err);
              return res.status(500).json({ error: { message: '创建失败' } });
            }
            res.json({ success: true });
          }
        );
      }
    }
  );
});

// AI 生成学习建议
async function generateAIAdvice(styleName, level, features) {
  const axios = require('axios');

  const prompt = `作为一个专业的美术教育专家，请为${level === 'beginner' ? '初学者' : level === 'intermediate' ? '进阶学习者' : '高级学习者'}提供关于${styleName}的学习建议。
${styleName}的特点包括：${features.join('、')}。
请给出3-5条具体、实用的学习建议，每条建议都应该详细且可执行。`;

  try {
    const response = await axios.post(
      process.env.ZAI_API_URL || 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
      {
        model: 'glm-4',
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
          'Authorization': `Bearer ${process.env.ZAI_API_KEY}`
        }
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('AI 生成建议失败:', error);
    throw error;
  }
}

// 默认建议
function getDefaultAdvice(style, level) {
  const learningPath = style.learningPath[level] || [];
  const firstStep = learningPath[0];

  return `
学习${style.name}的建议：

1. 从基础开始：${firstStep ? firstStep.content : '先了解该艺术风格的基本理念和特点'}

2. 多看大师作品：仔细观察${style.representatives.map(r => r.name).join('、')}等代表画家的作品，分析他们的技法和用色。

3. 循序渐进：按照学习路径，一步一个脚印地练习，不要急于求成。

4. 多写生：艺术来源于生活，多从生活中寻找创作灵感。

5. 坚持练习：每天保持一定的练习时间，量变才能引起质变。

${style.id === 'sketching' ? '6. 重视基本功：素描是所有绘画的基础，要特别重视形体结构和明暗关系的练习。' : ''}
${style.id.includes('impressionism') ? '6. 关注光影：印象派的核心是捕捉光影变化，要特别注意不同时间、不同天气下的光影表现。' : ''}
  `;
}

module.exports = router;
