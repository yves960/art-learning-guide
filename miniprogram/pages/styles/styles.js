// pages/styles/styles.js
const app = getApp();

Page({
  data: {
    styles: [],
    allStyles: [],
    categories: [],
    selectedCategory: null,
    keyword: ''
  },

  onLoad(options) {
    if (options.categoryId) {
      this.setData({ selectedCategory: options.categoryId });
      this.loadStylesByCategory(options.categoryId);
    } else {
      this.loadAllStyles();
    }
    this.loadCategories();
  },

  onShow() {
    if (app.globalData.pendingCategoryId) {
      const categoryId = app.globalData.pendingCategoryId;
      app.globalData.pendingCategoryId = null;
      this.setData({ selectedCategory: categoryId });
      this.loadStylesByCategory(categoryId);
    }
  },

  // 加载所有风格
  loadAllStyles() {
    app.request('/styles')
      .then(data => {
        this.setData({ styles: data.styles, allStyles: data.styles });
      })
      .catch(err => {
        console.error('加载风格失败', err);
        wx.showToast({
          title: '加载失败',
          icon: 'error'
        });
      });
  },

  // 按分类加载
  loadStylesByCategory(categoryId) {
    app.request(`/styles/category/${categoryId}`)
      .then(data => {
        this.setData({ styles: data.styles, allStyles: data.styles });
      })
      .catch(err => {
        console.error('加载风格失败', err);
      });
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

  // 搜索
  onSearch(e) {
    const keyword = e.detail.value;
    this.setData({ keyword });

    if (keyword) {
      const filtered = this.data.allStyles.filter(style =>
        style.name.includes(keyword) ||
        style.description.includes(keyword)
      );
      this.setData({ styles: filtered });
    } else {
      this.setData({ styles: this.data.allStyles });
    }
  },

  // 选择分类
  selectCategory(e) {
    const categoryId = e.currentTarget.dataset.id;
    if (this.data.selectedCategory === categoryId) {
      // 取消选择
      this.setData({ selectedCategory: null });
      this.loadAllStyles();
    } else {
      // 选择分类
      this.setData({ selectedCategory: categoryId });
      this.loadStylesByCategory(categoryId);
    }
  },

  // 查看详情
  goToDetail(e) {
    const styleId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/style-detail/style-detail?id=${styleId}`
    });
  }
});
