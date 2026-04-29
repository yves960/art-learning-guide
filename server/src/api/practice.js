const express = require('express');
const router = express.Router();
const { sqlAll, sqlRun } = require('../models/database');

function parsePositiveInteger(value) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

// 获取练习记录
router.get('/list', async (req, res) => {
  const { userId, limit = 20, offset = 0, styleId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: { message: '缺少用户ID' } });
  }

  const parsedUserId = parsePositiveInteger(userId);
  if (parsedUserId === null) {
    return res.status(400).json({ error: { message: '用户ID无效' } });
  }

  let query = 'SELECT * FROM practice_records WHERE user_id = ?';
  const params = [parsedUserId];

  if (styleId) {
    query += ' AND style_id = ?';
    params.push(styleId);
  }

  query += ' ORDER BY completed_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit, 10), parseInt(offset, 10));

  try {
    const rows = await sqlAll(query, params);
    res.json({ records: rows });
  } catch (err) {
    console.error('查询练习记录失败:', err);
    res.status(500).json({ error: { message: '查询失败' } });
  }
});

// 创建练习记录
router.post('/create', async (req, res) => {
  const { userId, styleId, practiceType, content, imageUrl } = req.body;

  if (!userId || !styleId || !practiceType) {
    return res.status(400).json({ error: { message: '缺少必要参数' } });
  }

  try {
    const result = await sqlRun(
      `INSERT INTO practice_records (user_id, style_id, practice_type, content, image_url)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, styleId, practiceType, content, imageUrl]
    );

    res.json({
      id: result.lastID,
      success: true
    });
  } catch (err) {
    console.error('创建练习记录失败:', err);
    res.status(500).json({ error: { message: '创建失败' } });
  }
});

// 获取练习建议
router.get('/suggestion/:styleId', async (req, res) => {
  const stylesData = req.app.locals.stylesData;
  const { level = 'beginner' } = req.query;

  const style = stylesData.styles.find(s => s.id === req.params.styleId);
  if (!style) {
    return res.status(404).json({ error: { message: '艺术风格不存在' } });
  }

  const learningPath = style.learningPath[level] || [];
  const currentStepIndex = Math.floor(Math.random() * learningPath.length);
  const currentStep = learningPath[currentStepIndex];

  // 调用AI生成具体练习建议
  try {
    const aiSuggestion = await generateAIPracticeSuggestion(style.name, level, currentStep);
    res.json({
      styleId: style.id,
      suggestion: aiSuggestion,
      currentStep
    });
  } catch (error) {
    // 降级：返回预设建议
    const defaultSuggestion = getDefaultPracticeSuggestion(style, level, currentStep);
    res.json({
      styleId: style.id,
      suggestion: defaultSuggestion,
      currentStep,
      fallback: true
    });
  }
});

// AI 生成练习建议
async function generateAIPracticeSuggestion(styleName, level, currentStep) {
  const axios = require('axios');

  const prompt = `作为一个专业的美术教师，请为学生设计一个${styleName}的练习任务。
学生水平：${level === 'beginner' ? '初学者' : level === 'intermediate' ? '进阶学习者' : '高级学习者'}
当前学习阶段：${currentStep ? currentStep.title : '基础阶段'}
学习内容：${currentStep ? currentStep.content : '基础训练'}

请给出：
1. 详细的练习任务描述（100-200字）
2. 具体的操作步骤（3-5步）
3. 需要注意的要点（2-3点）
4. 预计完成时间`;

  try {
    const response = await axios.post(
      'https://api.moonshot.cn/v1/chat/completions',
      {
        model: 'moonshot-v1-8k',
        messages: [
          {
            role: 'system',
            content: '你是一个专业的美术教师，擅长设计绘画练习任务。'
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
    console.error('AI 生成练习建议失败:', error);
    throw error;
  }
}

// 默认练习建议
function getDefaultPracticeSuggestion(style, level, currentStep) {
  const suggestions = {
    sketching: {
      beginner: `
练习任务：线条控制练习

操作步骤：
1. 准备一张素描纸和HB、2B、4B铅笔
2. 画一条直线，从左上角到右下角，保持线条均匀
3. 重复画10条直线，尝试控制线条的粗细
4. 接下来练习曲线，从圆的左边开始，顺时针画圆
5. 练习排线，用不同密度的排线表现不同的灰度

注意事项：
- 保持手腕放松，用整个手臂带动铅笔
- 每条线条要一笔完成，避免断续
- 从慢开始，逐渐提高速度

预计完成时间：30分钟
      `
    },
    impressionism: {
      beginner: `
练习任务：捕捉晨光

操作步骤：
1. 选择一个有晨光照射的景物（如窗台、书桌一角）
2. 用简单的几何形状概括物体的形态
3. 快速铺出大色调，注意光源方向
4. 细致描绘光影变化，特别是受光面和背光面的对比
5. 重点表现早晨光线的温暖感

注意事项：
- 要快速作画，捕捉光线的变化
- 注意色彩的冷暖对比
- 不要过度修饰，保持笔触的生动性

预计完成时间：1小时
      `
    }
  };

  return suggestions[style.id]?.[level] || `
练习任务：${currentStep ? currentStep.title : '基础练习'}

操作步骤：
1. 理解练习目标：${currentStep ? currentStep.content : '掌握基本技法'}
2. 准备必要的画材
3. 按照学习要求开始练习
4. 完成后与大师作品对比
5. 记录遇到的问题和心得

注意事项：
- 保持耐心，不要急于求成
- 多观察、多思考、多练习
- 及时记录学习心得

预计完成时间：${currentStep ? currentStep.duration : '1小时'}
  `;
}

module.exports = router;
