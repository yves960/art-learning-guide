// pages/practice/practice.js
const app = getApp();

Page({
  data: {
    styleId: '',
    stepIndex: 0,
    styleName: '',
    suggestion: '',
    loading: true
  },

  onLoad(options) {
    if (options.styleId) {
      this.setData({
        styleId: options.styleId,
        stepIndex: parseInt(options.stepIndex) || 0
      });
      this.loadStyleName(options.styleId);
      this.loadSuggestion(options.styleId);
    } else {
      // 从 TabBar 直接进入，无 styleId，显示引导
      this.setData({ loading: false, noStyle: true });
    }
  },

  onShow() {
    // TabBar 页面每次显示时，如果有 styleId 则刷新建议
    if (this.data.styleId && !this.data.loading) {
      this.loadSuggestion(this.data.styleId);
    }
  },

  // 加载风格名称
  loadStyleName(styleId) {
    app.request(`/styles/${styleId}`)
      .then(data => {
        this.setData({ styleName: data.name });
      })
      .catch(err => {
        console.error('加载风格失败', err);
      });
  },

  // 加载练习建议
  loadSuggestion(styleId) {
    const level = app.globalData.learningLevel;
    app.request(`/practice/suggestion/${styleId}?level=${level}`)
      .then(data => {
        this.setData({
          suggestion: data.suggestion,
          loading: false
        });
      })
      .catch(err => {
        console.error('加载练习建议失败', err);
        this.setData({ loading: false });
      });
  },

  // 开始练习
  startPractice() {
    wx.showModal({
      title: '开始练习',
      content: '准备好了吗？开始这次练习吧！',
      success: (res) => {
        if (res.confirm) {
          wx.showToast({
            title: '开始吧！',
            icon: 'success'
          });
          // 可以添加计时功能
        }
      }
    });
  },

  // 完成练习
  completePractice() {
    wx.showModal({
      title: '完成练习',
      content: '这次练习完成了吗？',
      success: (res) => {
        if (res.confirm) {
          // 记录练习
          this.recordPractice();
        }
      }
    });
  },

  // 记录练习
  recordPractice() {
    const userId = app.globalData.userId || 'temp';
    const { styleId, stepIndex } = this.data;

    app.request('/practice/create', 'POST', {
      userId,
      styleId,
      practiceType: 'guided',
      content: `步骤 ${stepIndex + 1} 练习`,
      imageUrl: ''
    })
      .then(data => {
        if (data.success) {
          wx.showToast({
            title: '已记录',
            icon: 'success'
          });
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        }
      })
      .catch(err => {
        console.error('记录练习失败', err);
        wx.showToast({
          title: '记录失败',
          icon: 'error'
        });
      });
  },

  // 获取新建议
  refreshSuggestion() {
    this.setData({ loading: true });
    this.loadSuggestion(this.data.styleId);
  }
});
