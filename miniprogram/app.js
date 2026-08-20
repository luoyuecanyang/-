// app.js
App({
  onLaunch() {
    wx.cloud.init({
      env: 'cloudbase-d4gwx7bh5919e8e4c',
      traceUser: true
    })
    // 监听页面切换，拦截管理员跳转
    wx.onAppRoute(() => {
      const userInfo = wx.getStorageSync('userInfo')
      if (userInfo && userInfo.role === 1) {
        const pages = getCurrentPages()
        const currentPage = pages[pages.length - 1]
        if (currentPage && currentPage.route !== 'pages/batchRegister/batchRegister') {
          wx.redirectTo({ url: '/pages/batchRegister/batchRegister' })
        }
      }
    })
  },
  globalData: {
    userInfo: null
  }
})