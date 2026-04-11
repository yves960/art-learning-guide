// app.js
App({
  globalData: {
    userInfo: null,
    serverUrl: 'https://accomplished-solace-production.up.railway.app/api',
    token: '',
    currentStyle: null,
    learningLevel: 'beginner', // beginner, intermediate, advanced
    favoriteStyles: []
  },

  onLaunch() {
    this.checkLogin();
    this.loadUserPreferences();
  },

  checkLogin() {
    const token = wx.getStorageSync('token');
    if (token) {
      this.globalData.token = token;
    }
  },

  loadUserPreferences() {
    const level = wx.getStorageSync('learningLevel');
    const favorites = wx.getStorageSync('favoriteStyles');
    if (level) this.globalData.learningLevel = level;
    if (favorites) this.globalData.favoriteStyles = favorites;
  },

  request(url, method, data) {
    const token = this.globalData.token;

    return new Promise((resolve, reject) => {
      wx.request({
        url: this.globalData.serverUrl + url,
        method: method || 'GET',
        data: data,
        header: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        success: (res) => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(res.data);
          } else {
            reject(res.data);
          }
        },
        fail: reject
      });
    });
  }
});
