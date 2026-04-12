// pages/learn/learn.js
const app = getApp();

Page({
  data: {
    styleId: '',
    styleName: '',
    level: 'beginner',
    learningPath: [],
    progress: null,
    currentStep: 0
  },

  onLoad(options) {
    if (options.styleId) {
      this.setData({
        styleId: options.styleId,
        level: options.level || 'beginner'
      });
      this.loadLearningPath(options.styleId, options.level);
      this.loadProgress(options.styleId, options.level);
    }
  },

  onShow() {
    if (app.globalData.pendingStyleId) {
      const styleId = app.globalData.pendingStyleId;
      const level = app.globalData.learningLevel || 'beginner';
      app.globalData.pendingStyleId = null;
      this.setData({ styleId, level });
      this.loadLearningPath(styleId, level);
      this.loadProgress(styleId, level);
    }
  },

  // 加载学习路径
  loadLearningPath(styleId, level) {
    app.request(`/learn/path/${styleId}?level=${level}`)
      .then(data => {
        this.setData({
          styleName: data.styleName,
          learningPath: data.path
        });
      })
      .catch(err => {
        console.error('加载学习路径失败', err);
      });
  },

  // 加载学习进度
  loadProgress(styleId) {
    app.request(`/learn/progress/${styleId}?userId=${app.globalData.userId || 'temp'}`)
      .then(data => {
        if (data.progress) {
          this.setData({
            progress: data.progress,
            currentStep: data.progress.currentStep
          });
        }
      })
      .catch(err => {
        console.error('加载进度失败', err);
      });
  },

  // 完成步骤
  completeStep(e) {
    const stepIndex = e.currentTarget.dataset.index;
    const { styleId, level } = this.data;

    app.request(`/learn/progress/${styleId}`, 'POST', {
      userId: app.globalData.userId || 'temp',
      level: level,
      stepIndex: stepIndex
    })
      .then(data => {
        if (data.success) {
          const key = 'learnedStyles';
          let learned = wx.getStorageSync(key) || [];
          if (!learned.includes(styleId)) {
            learned = [...learned, styleId];
            wx.setStorageSync(key, learned);
          }
          wx.showToast({
            title: '已完成',
            icon: 'success'
          });
          this.setData({ currentStep: stepIndex + 1 });
        }
      })
      .catch(err => {
        console.error('更新进度失败', err);
      });
  },

  // 开始练习
  startPractice(e) {
    const stepIndex = e.currentTarget.dataset.index;
    wx.navigateTo({
      url: `/pages/practice/practice?styleId=${this.data.styleId}&stepIndex=${stepIndex}`
    });
  },

  // 切换水平
  switchLevel(e) {
    const level = e.currentTarget.dataset.level;
    this.setData({ level });
    this.loadLearningPath(this.data.styleId, level);
    this.loadProgress(this.data.styleId, level);
  }
});
