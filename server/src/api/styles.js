// api/styles.js
const express = require('express');
const router = express.Router();

// 获取所有艺术风格
router.get('/', (req, res) => {
  const stylesData = req.app.locals.stylesData;
  res.json({
    styles: stylesData.styles,
    categories: stylesData.categories
  });
});

// 搜索风格
router.get('/search', (req, res) => {
  const { q } = req.query;
  if (!q) {
    return res.status(400).json({ error: { message: '缺少搜索关键词' } });
  }
  const stylesData = req.app.locals.stylesData;
  const keyword = q.toLowerCase();
  const results = stylesData.styles.filter(s =>
    s.name.toLowerCase().includes(keyword) ||
    (s.description && s.description.toLowerCase().includes(keyword)) ||
    (s.features && s.features.some(f => f.toLowerCase().includes(keyword)))
  );
  res.json({ styles: results, total: results.length });
});

// 获取单个艺术风格详情
router.get('/:styleId', (req, res) => {
  const stylesData = req.app.locals.stylesData;
  const style = stylesData.styles.find(s => s.id === req.params.styleId);

  if (!style) {
    return res.status(404).json({ error: { message: '艺术风格不存在' } });
  }

  res.json(style);
});

// 获取分类下的风格
router.get('/category/:categoryId', (req, res) => {
  const stylesData = req.app.locals.stylesData;
  const category = stylesData.categories.find(c => c.id === req.params.categoryId);

  if (!category) {
    return res.status(404).json({ error: { message: '分类不存在' } });
  }

  const styles = stylesData.styles.filter(s => category.styles.includes(s.id));
  res.json({
    category,
    styles
  });
});

module.exports = router;
