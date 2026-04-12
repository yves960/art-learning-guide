// pages/style-detail/style-detail.js
const app = getApp();

Page({
  data: {
    styleId: '',
    style: null,
    level: 'beginner',
    materials: null,
    advice: '',
    loading: true
  },

  onLoad(options) {
    const styleId = options.styleId || options.id;
    if (styleId) {
      this.setData({ styleId });
      this.loadStyleDetail(styleId);
      this.loadMaterials(styleId);
      this.loadLevel();
    }
  },

  // 加载风格详情
  loadStyleDetail(styleId) {
    app.request(`/styles/${styleId}`)
      .then(data => {
        this.setData({
          style: data,
          loading: false
        });
        this.loadAdvice(styleId);
      })
      .catch(err => {
        console.error('加载风格详情失败', err);
        wx.showToast({
          title: '加载失败',
          icon: 'error'
        });
      });
  },

  // 加载画材
  loadMaterials(styleId) {
    app.request(`/materials/${styleId}`)
      .then(data => {
        this.setData({ materials: data });
      })
      .catch(err => {
        console.error('加载画材失败', err);
      });
  },

  // 加载学习水平
  loadLevel() {
    this.setData({
      level: app.globalData.learningLevel
    });
  },

  // 加载AI建议
  loadAdvice(styleId) {
    const level = app.globalData.learningLevel;
    app.request(`/learn/advice/${styleId}?level=${level}`)
      .then(data => {
        const advice = data.advice || '';
        if (!advice || data.fallback) {
          this.setData({ advice: advice || '暂无学习建议，请稍后再试。' });
        } else {
          this.setData({ advice });
        }
      })
      .catch(err => {
        console.error('加载建议失败', err);
        this.setData({ advice: '学习建议加载失败，请检查网络后重试。' });
      });
  },

  // 切换水平
  changeLevel(e) {
    const level = e.currentTarget.dataset.level;
    this.setData({ level });
    app.globalData.learningLevel = level;
    wx.setStorageSync('learningLevel', level);
    this.loadAdvice(this.data.styleId);
  },

  // 去学习（学习页为 Tab，需 switchTab + 全局 pending）
  goToLearn() {
    app.globalData.pendingStyleId = this.data.styleId;
    app.globalData.learningLevel = this.data.level;
    wx.setStorageSync('learningLevel', this.data.level);
    wx.switchTab({
      url: '/pages/learn/learn'
    });
  },

  // 去练习
  goToPractice() {
    wx.navigateTo({
      url: `/pages/practice/practice?styleId=${this.data.styleId}`
    });
  },

  // 查看代表人物
  viewArtist(e) {
    if (!this.data.style || !this.data.style.representatives) return;
    const index = e.currentTarget.dataset.index;
    const artist = this.data.style.representatives[index];
    if (!artist) return;
    wx.showModal({
      title: artist.name,
      content: `${artist.description}\n\n代表作品：\n${artist.works.join('、')}`,
      showCancel: false
    });
  },

  copyWorks() {
    if (!this.data.style || !this.data.style.representatives) return;
    const works = this.data.style.representatives.map(r => r.name + ':' + r.works.join(',')).join('\n');
    wx.setClipboardData({
      data: works,
      success: () => {
        wx.showToast({
          title: '已复制',
          icon: 'success'
        });
      }
    });
  }
});
