// api/materials.js
const express = require('express');
const router = express.Router();

// 获取所有画材列表
router.get('/', (req, res) => {
  const stylesData = req.app.locals.stylesData;
  const allMaterials = stylesData.styles.map(style => ({
    styleId: style.id,
    styleName: style.name,
    materials: style.materials
  }));
  res.json({ materials: allMaterials });
});

// 画材对比（必须在 /:styleId 前定义，否则 "compare" 会被匹配为 styleId）
router.get('/compare/:materialType', (req, res) => {
  const materialType = req.params.materialType;

  const comparisons = {
    'pencil': {
      types: [
        { name: '铅笔', pros: ['易修改', '便于携带', '价格便宜'], cons: ['难以表现丰富色彩'] },
        { name: '炭笔', pros: ['表现力强', '画面丰富'], cons: ['不易修改', '需要定画液'] }
      ]
    },
    'paint': {
      types: [
        { name: '油画颜料', pros: ['色彩饱和', '可反复修改', '保存时间长'], cons: ['价格较高', '干燥慢'] },
        { name: '水彩颜料', pros: ['价格适中', '携带方便', '透明感'], cons: ['难以修改', '对纸张要求高'] },
        { name: '丙烯颜料', pros: ['干燥快', '价格适中', '防水'], cons: ['干燥后难以修改'] }
      ]
    },
    'paper': {
      types: [
        { name: '素描纸', pros: ['适合素描', '纹理丰富', '价格适中'], cons: ['不适合水彩'] },
        { name: '水彩纸', pros: ['吸水性好', '适合水彩'], cons: ['价格较高', '纹理有限'] },
        { name: '油画布', pros: ['适合油画', '可反复修改'], cons: ['需要画架', '价格较高'] }
      ]
    }
  };

  const comparison = comparisons[materialType];
  if (!comparison) {
    return res.status(404).json({ error: { message: '画材类型不存在' } });
  }

  res.json(comparison);
});

// 获取艺术风格对应的画材推荐
router.get('/:styleId', (req, res) => {
  const stylesData = req.app.locals.stylesData;
  const style = stylesData.styles.find(s => s.id === req.params.styleId);

  if (!style) {
    return res.status(404).json({ error: { message: '艺术风格不存在' } });
  }

  res.json({
    styleId: style.id,
    styleName: style.name,
    materials: style.materials
  });
});

// 根据预算推荐画材
router.get('/:styleId/recommend', (req, res) => {
  const stylesData = req.app.locals.stylesData;
  const { budget = 'medium' } = req.query;

  const style = stylesData.styles.find(s => s.id === req.params.styleId);
  if (!style) {
    return res.status(404).json({ error: { message: '艺术风格不存在' } });
  }

  const recommendations = generateRecommendations(style.materials, budget);
  res.json({
    styleId: style.id,
    budget,
    recommendations
  });
});

// 根据预算生成推荐
function generateRecommendations(materials, budget) {
  const recommendations = {
    essential: [],
    optional: []
  };

  materials.essential.forEach(item => {
    const rec = {
      ...item,
      budgetTips: getBudgetTips(item, budget)
    };
    recommendations.essential.push(rec);
  });

  materials.optional.forEach(item => {
    const rec = {
      ...item,
      budgetTips: getBudgetTips(item, budget)
    };
    recommendations.optional.push(rec);
  });

  return recommendations;
}

// 根据预算给出建议
function getBudgetTips(material, budget) {
  const tips = {
    low: '预算有限，建议购买性价比高的品牌，如国产的马利、马可等',
    medium: '中等预算，可以选择温莎·牛顿、辉柏嘉等国际知名品牌',
    high: '预算充足，建议购买艺术家级产品，如伦勃朗、康颂等高端品牌'
  };

  return tips[budget] || tips.medium;
}

module.exports = router;
