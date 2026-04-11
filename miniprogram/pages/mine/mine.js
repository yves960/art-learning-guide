// pages/mine/mine.js
const app = getApp();

Page({
  data: {
    userInfo: null,
    levelText: '初学者',
    stats: {
      totalStyles: 4,
      learningStyles: 0,
      practiceCount: 0,
      completedSteps: 0
    },
    menuList: [
      { icon: '📊', title: '学习统计', url: '' },
      { icon: '🎯', title: '我的目标', url: '' },
      { icon: '📝', title: '练习记录', url: '' },
      { icon: '⚙️', title: '设置', url: '' },
      { icon: 'ℹ️', title: '关于', url: '' }
    ]
  },

  onLoad() {
    this.loadUserInfo();
    this.loadStats();
    this.updateLevelText();
  },

  onShow() {
    this.loadStats();
    this.updateLevelText();
  },

  // 更新学习水平文字
  updateLevelText() {
    const levelMap = {
      'beginner': '初学者',
      'intermediate': '进阶学习者',
      'advanced': '高级学习者'
    };
    this.setData({
      levelText: levelMap[app.globalData.learningLevel] || '初学者'
    });
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({ userInfo });
    }
  },

  // 加载统计
  loadStats() {
    const learningStyles = wx.getStorageSync('learningStyles') || [];
    const practiceRecords = wx.getStorageSync('practiceRecords') || [];

    this.setData({
      stats: {
        totalStyles: 4,
        learningStyles: learningStyles.length,
        practiceCount: practiceRecords.length,
        completedSteps: practiceRecords.reduce((acc, r) => acc + (r.completedSteps?.length || 0), 0)
      }
    });
  },

  // 菜单点击
  onMenuTap(e) {
    const { url, title } = e.currentTarget.dataset;
    if (url) {
      wx.navigateTo({ url });
    } else {
      wx.showModal({
        title: title,
        content: '该功能正在开发中，敬请期待！',
        showCancel: false
      });
    }
  },

  // 显示关于
  showAbout() {
    wx.showModal({
      title: '关于',
      content: '艺术学习指南 v1.0.0\n为美术生打造的智能学习平台',
      showCancel: false
    });
  },

  // 切换学习水平
  changeLevel() {
    const levels = ['beginner', 'intermediate', 'advanced'];
    const levelNames = ['初学者', '进阶', '高级'];
    const currentIndex = levels.indexOf(app.globalData.learningLevel);
    const nextIndex = (currentIndex + 1) % levels.length;
    const nextLevel = levels[nextIndex];

    wx.showModal({
      title: '切换学习水平',
      content: `确定要切换到${levelNames[nextIndex]}吗？`,
      success: (res) => {
        if (res.confirm) {
          app.globalData.learningLevel = nextLevel;
          wx.setStorageSync('learningLevel', nextLevel);
          wx.showToast({
            title: '已切换',
            icon: 'success'
          });
          setTimeout(() => {
            wx.reLaunch({
              url: '/pages/index/index'
            });
          }, 1500);
        }
      }
    });
  },

  // 清除缓存
  clearCache() {
    wx.showModal({
      title: '确认清除',
      content: '确定要清除所有缓存数据吗？',
      success: (res) => {
        if (res.confirm) {
          const keepToken = app.globalData.token;
          const keepLevel = app.globalData.learningLevel;
          wx.clearStorageSync();
          if (keepLevel) wx.setStorageSync('learningLevel', keepLevel);
          app.globalData.userInfo = null;
          app.globalData.favoriteStyles = [];
          this.setData({ userInfo: null });
          this.updateLevelText();
          wx.showToast({
            title: '已清除',
            icon: 'success'
          });
          setTimeout(() => {
            wx.reLaunch({
              url: '/pages/index/index'
            });
          }, 1500);
        }
      }
    });
  }
});
