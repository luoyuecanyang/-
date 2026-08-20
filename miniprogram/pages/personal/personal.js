// pages/personal/personal.js
Page({
  data: { userInfo: {} },
  onShow() {
    this.setData({ userInfo: wx.getStorageSync("userInfo") || {} })
  },
  goEditInfo() {
    wx.navigateTo({ url: '/pages/editInfo/editInfo' })
  },
  goModifyPwd() {
    wx.navigateTo({ url: '/pages/modifyPwd/modifyPwd' })
  },

// pages/personal/personal.js
// 在 Page 中增加获取 userInfo 的方法（如果已有请确保正确）

setWarningScore() {
  const userInfo = wx.getStorageSync("userInfo")
  if (!userInfo || userInfo.role !== 2) {
    wx.showToast({ title: '无权限', icon: 'none' })
    return
  }
  wx.showModal({
    title: '设置警戒积分线',
    editable: true,
    placeholderText: '0-1000',
    success: async (res) => {
      if (res.confirm && res.content) {
        const value = parseInt(res.content)
        if (isNaN(value) || value < 0 || value > 1000) {
          wx.showToast({ title: '请输入0-1000的数字', icon: 'none' })
          return
        }
        wx.showLoading({ title: '保存中' })
        try {
          const result = await wx.cloud.callFunction({
            name: 'updateWarningScore',
            data: { 
              value: value,
              account: userInfo.account   // 关键：传入账号
            }
          })
          wx.hideLoading()
          if (result.result.code === 200) {
            wx.showToast({ title: '设置成功' })
          } else {
            wx.showToast({ title: result.result.msg, icon: 'none' })
          }
        } catch (err) {
          wx.hideLoading()
          wx.showToast({ title: '网络错误', icon: 'none' })
        }
      }
    }
  })
},

  logout() {
    wx.showModal({
      title: '提示',
      content: '确定退出登录吗？',
      success: res => {
        if (res.confirm) {
          wx.removeStorageSync("userInfo")
          wx.reLaunch({ url: '/pages/login/login' })
        }
      }
    })
  }
})