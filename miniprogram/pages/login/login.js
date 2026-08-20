Page({
  data: { account: "", pwd: "" },
  inputAccount(e) { this.setData({ account: e.detail.value }) },
  inputPwd(e) { this.setData({ pwd: e.detail.value }) },
  handleLogin() {
    const { account, pwd } = this.data
    if (!account || !pwd) return wx.showToast({ title: "请输入账号和密码", icon: "none" })
    wx.showLoading({ title: "登录中" })
    wx.cloud.callFunction({
      name: 'login',
      data: { account, pwd }
    }).then(res => {
      wx.hideLoading()
      if (res.result.code === 200) {
        wx.setStorageSync("userInfo", res.result.user)
        getApp().globalData.userInfo = res.result.user
        wx.switchTab({ url: "/pages/index/index" })
        wx.showToast({ title: "登录成功" })
      } else {
        wx.showToast({ title: res.result.msg, icon: "none" })
      }
    }).catch(err => {
      wx.hideLoading()
      wx.showToast({ title: "网络错误", icon: "none" })
    })
  }
})