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
    this.loadData();
    this.loadUserLevel();
  },

  onShow() {
    this.loadUserLevel();
  },

  loadData() {
    const level = app.globalData.learningLevel;
    app.request('/styles')
      .then(data => {
        this.setData({ categories: data.categories });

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
        console.error('加载数据失败', err);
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
      url: `/pages/style-detail/style-detail?id=${styleId}`
    });
  },

  // 跳转学习路径
  goToLearn(e) {
    const styleId = e.currentTarget.dataset.id;
    app.globalData.pendingStyleId = styleId;
    wx.switchTab({ url: '/pages/learn/learn' });
  },

  // 跳转分类
  goToCategory(e) {
    const categoryId = e.currentTarget.dataset.id;
    app.globalData.pendingCategoryId = categoryId;
    wx.switchTab({ url: '/pages/styles/styles' });
  },

  // 切换学习水平
  changeLevel(e) {
    const level = e.currentTarget.dataset.level;
    const names = { beginner: '初学者', intermediate: '进阶', advanced: '高级' };
    app.globalData.learningLevel = level;
    wx.setStorageSync('learningLevel', level);
    this.setData({ userLevel: level });
    this.loadData();
    wx.showToast({ title: `已切换为${names[level]}`, icon: 'success' });
  },

  // 查看全部风格
  goToAllStyles() {
    wx.switchTab({
      url: '/pages/styles/styles'
    });
  }
});
