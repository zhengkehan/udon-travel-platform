App({
  globalData: {
    baseUrl: 'http://127.0.0.1:7001',

    // 模拟用户 ID — 实际项目通过 wx.login() 换取 openid
    userId: '',

    // 用户信息缓存
    userInfo: null,
  },

  onLaunch() {
    // 模拟登录：生成一个临时 userId
    // 真实项目流程：wx.login() → 后端 code2session → 返回 openid / userId
    const storedUserId = wx.getStorageSync('userId')
    if (storedUserId) {
      this.globalData.userId = storedUserId
    } else {
      // 用时间戳生成临时 ID（仅用于本地演示）
      const tempId = 'temp_user_' + Date.now()
      wx.setStorageSync('userId', tempId)
      this.globalData.userId = tempId
    }

    console.log('[App] userId:', this.globalData.userId)
  },

  /** 获取当前用户 ID（需先登录） */
  getUserId() {
    return this.globalData.userId
  },
})
