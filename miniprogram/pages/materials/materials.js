// pages/materials/materials.js
const app = getApp();

Page({
  data: {
    materials: null,
    styleName: '',
    styleId: '',
    budget: 'medium'
  },

  onLoad(options) {
    if (!options.styleId) {
      wx.showToast({ title: '请从风格详情进入', icon: 'none', duration: 2000 });
      setTimeout(() => wx.navigateBack({ delta: 1 }), 2000);
      return;
    }
    this.setData({ styleId: options.styleId });
    this.loadMaterials(options.styleId);
    this.loadStyleName(options.styleId);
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

  // 切换预算
  switchBudget(e) {
    const budget = e.currentTarget.dataset.budget;
    this.setData({ budget });

    app.request(`/materials/${this.data.styleId}/recommend?budget=${budget}`)
      .then(data => {
        this.setData({ materials: data });
      })
      .catch(err => {
        console.error('加载推荐失败', err);
      });
  },

  // 查看画材对比
  compareMaterials() {
    wx.showModal({
      title: '画材对比',
      content: '画材对比功能开发中，敬请期待！',
      showCancel: false
    });
  },

  // 复制画材列表
  copyMaterials() {
    if (!this.data.materials) return;

    const materials = this.data.materials;
    const essential = materials.essential || materials.materials?.essential || [];
    const optional = materials.optional || materials.materials?.optional || [];

    let text = `${this.data.styleName} 画材清单\n\n`;
    text += `必备画材：\n`;
    essential.forEach(item => {
      text += `• ${item.name}`;
      if (item.tips) text += ` (${item.tips})`;
      text += '\n';
    });

    if (optional.length > 0) {
      text += `\n可选画材：\n`;
      optional.forEach(item => {
        text += `• ${item.name}`;
        if (item.tips) text += ` (${item.tips})`;
        text += '\n';
      });
    }

    wx.setClipboardData({
      data: text,
      success: () => {
        wx.showToast({
          title: '已复制',
          icon: 'success'
        });
      }
    });
  }
});
