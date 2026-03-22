// pages/index/index.js
const app = getApp();

Page({
  data: {
    recommendedStyles: [],
    featuredStyle: null,
    userLevel: 'beginner',
    categories: []
  },

  onLoad() {
    this.loadCategories();
    this.loadRecommendedStyles();
    this.loadUserLevel();
  },

  onShow() {
    this.loadUserLevel();
  },

  // 加载分类
  loadCategories() {
    app.request('/styles')
      .then(data => {
        this.setData({ categories: data.categories });
      })
      .catch(err => {
        console.error('加载分类失败', err);
      });
  },

  // 加载推荐风格
  loadRecommendedStyles() {
    const level = app.globalData.learningLevel;
    app.request('/styles')
      .then(data => {
        // 根据用户水平推荐
        const recommended = data.styles.filter(style => {
          if (level === 'beginner') {
            return style.id === 'realism' || style.id === 'impressionism';
          } else if (level === 'intermediate') {
            return style.id === 'post-impressionism';
          } else {
            return true;
          }
        }).slice(0, 3);

        this.setData({
          recommendedStyles: recommended,
          featuredStyle: data.styles[0]
        });
      })
      .catch(err => {
        console.error('加载推荐失败', err);
      });
  },

  // 加载用户水平
  loadUserLevel() {
    this.setData({
      userLevel: app.globalData.learningLevel
    });
  },

  // 跳转风格详情
  goToStyleDetail(e) {
    const styleId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/styles/styles?id=${styleId}`
    });
  },

  // 跳转学习路径
  goToLearn(e) {
    const styleId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/learn/learn?styleId=${styleId}`
    });
  },

  // 跳转分类
  goToCategory(e) {
    const categoryId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/styles/styles?categoryId=${categoryId}`
    });
  }
});
