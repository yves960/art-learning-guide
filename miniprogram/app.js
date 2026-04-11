App({
  globalData: {
    userInfo: null,
    // 微信云托管环境使用云托管分配的域名
    // 本地开发/其他环境使用配置的地址
    serverUrl: 'https://art-learning-guide-244975-6-1421126592.sh.run.tcloudbase.com/api',
    token: '',
    currentStyle: null,
    learningLevel: 'beginner', // beginner, intermediate, advanced
    favoriteStyles: []
  },

  onLaunch() {
    this.detectEnvironment();
    this.checkLogin();
    this.loadUserPreferences();
  },

  // 检测运行环境
  detectEnvironment() {
    // #ifdef MP-WEIXIN
    // 微信小程序环境
    if (typeof wx.getAccountInfoSync === 'function') {
      const accountInfo = wx.getAccountInfoSync();
      // 云开发环境会在 envList 中体现
      if (accountInfo.miniProgram && accountInfo.miniProgram.envVersion) {
        console.log('微信小程序环境:', accountInfo.miniProgram.envVersion);
      }
    }
    // #endif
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
