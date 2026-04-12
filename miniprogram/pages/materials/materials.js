// pages/materials/materials.js
const app = getApp();

Page({
  data: {
    pickerMode: false,
    styleOptions: [],
    materials: null,
    styleName: '',
    styleId: '',
    budget: 'medium',
    loading: true
  },

  onLoad(options) {
    if (options.styleId) {
      this.enterDetail(options.styleId);
    } else {
      this.setData({ pickerMode: true, loading: true, materials: null });
      this.loadStylePicker();
    }
  },

  onShow() {
    const pending = app.globalData.pendingMaterialsStyleId;
    if (pending) {
      app.globalData.pendingMaterialsStyleId = null;
      this.enterDetail(pending);
    }
  },

  loadStylePicker() {
    app
      .request('/styles')
      .then(data => {
        const list = (data.styles || []).map(s => ({
          id: s.id,
          name: s.name,
          period: s.period,
          origin: s.origin
        }));
        this.setData({
          styleOptions: list,
          loading: false
        });
      })
      .catch(err => {
        console.error('加载风格列表失败', err);
        this.setData({ loading: false });
        wx.showToast({ title: '加载失败', icon: 'none' });
      });
  },

  enterDetail(styleId) {
    this.setData({
      pickerMode: false,
      styleId,
      materials: null,
      loading: true,
      budget: 'medium'
    });
    this.loadMaterials(styleId);
    this.loadStyleName(styleId);
  },

  onPickStyle(e) {
    const styleId = e.currentTarget.dataset.id;
    if (!styleId) return;
    this.enterDetail(styleId);
  },

  backToPicker() {
    this.setData({
      pickerMode: true,
      materials: null,
      styleId: '',
      styleName: '',
      loading: false
    });
    if (!this.data.styleOptions.length) {
      this.loadStylePicker();
    }
  },

  loadMaterials(styleId) {
    app
      .request(`/materials/${styleId}`)
      .then(data => {
        this.setData({ materials: data, loading: false });
      })
      .catch(err => {
        console.error('加载画材失败', err);
        this.setData({ loading: false });
        wx.showToast({ title: '加载画材失败', icon: 'none' });
      });
  },

  loadStyleName(styleId) {
    app
      .request(`/styles/${styleId}`)
      .then(data => {
        this.setData({ styleName: data.name });
      })
      .catch(err => {
        console.error('加载风格失败', err);
      });
  },

  switchBudget(e) {
    const budget = e.currentTarget.dataset.budget;
    this.setData({ budget });

    app
      .request(`/materials/${this.data.styleId}/recommend?budget=${budget}`)
      .then(data => {
        const normalized = data.recommendations
          ? { ...data, materials: data.recommendations }
          : data;
        this.setData({ materials: normalized });
      })
      .catch(err => {
        console.error('加载推荐失败', err);
      });
  },

  compareMaterials() {
    wx.showModal({
      title: '画材对比',
      content: '画材对比功能开发中，敬请期待！',
      showCancel: false
    });
  },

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
