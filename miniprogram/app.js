// 后端地址：默认微信云托管。
// 本地开发可在开发者工具控制台执行一次切到本地后端：
//   wx.setStorageSync('ART_LEARNING_SERVER_URL', 'http://127.0.0.1:3001/api')
// 清除则恢复默认：wx.removeStorageSync('ART_LEARNING_SERVER_URL')
// （小程序运行时无 process.env，用 storage 键作等价的环境变量入口）
const DEFAULT_SERVER_URL = 'https://art-learning-guide-244975-6-1421126592.sh.run.tcloudbase.com/api';

function resolveServerUrl() {
  try {
    const override = wx.getStorageSync('ART_LEARNING_SERVER_URL');
    if (override) return override;
  } catch (e) {
    // storage 不可用时回退默认值
  }
  return DEFAULT_SERVER_URL;
}

App({
  globalData: {
    userInfo: null,
    serverUrl: DEFAULT_SERVER_URL,
    token: '',
    currentStyle: null,
    learningLevel: 'beginner', // beginner, intermediate, advanced
    favoriteStyles: [],
    pendingMaterialsStyleId: null
  },

  onLaunch() {
    this.globalData.serverUrl = resolveServerUrl();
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
