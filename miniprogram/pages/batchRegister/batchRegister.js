// pages/batchRegister/batchRegister.js
Page({
  data: {
    userData: '',
    resultMsg: ''
  },

  onLoad() {
    const userInfo = wx.getStorageSync('userInfo')
    if (!userInfo || userInfo.role !== 1) {
      wx.showToast({ title: '无权限访问', icon: 'none' })
      setTimeout(() => {
        wx.reLaunch({ url: '/pages/login/login' })
      }, 1500)
    }
  },

  onInput(e) {
    this.setData({ userData: e.detail.value })
  },

  async batchRegister() {
    const raw = this.data.userData.trim()
    if (!raw) {
      wx.showToast({ title: '请输入用户数据', icon: 'none' })
      return
    }

    const lines = raw.split('\n')
    const users = []
    for (let line of lines) {
      line = line.trim()
      if (!line) continue
      const parts = line.split(/\s+/)
      if (parts.length < 4) {
        wx.showToast({ title: '格式错误：每行至少需要账号、姓名、密码、角色', icon: 'none' })
        return
      }
      const [account, name, pwd, role, branch = ''] = parts
      if (!['1', '2', '3'].includes(role)) {
        wx.showToast({ title: '角色必须是1、2或3', icon: 'none' })
        return
      }
      users.push({ account, name, pwd, role: parseInt(role), branch })
    }

    if (users.length === 0) return

    wx.showLoading({ title: '注册中...' })
    try {
      const res = await wx.cloud.callFunction({
        name: 'batchRegister',
        data: { users }
      })
      wx.hideLoading()
      if (res.result.code === 200) {
        this.setData({ resultMsg: `成功注册 ${res.result.successCount} 个账号` })
        wx.showToast({ title: '注册完成', icon: 'success' })
        this.setData({ userData: '' })
      } else {
        wx.showToast({ title: res.result.msg || '注册失败', icon: 'none' })
      }
    } catch (err) {
      wx.hideLoading()
      wx.showToast({ title: '网络错误', icon: 'none' })
    }
  },

  logout() {
    wx.showModal({
      title: '提示',
      content: '确定退出登录吗？',
      success: res => {
        if (res.confirm) {
          wx.removeStorageSync('userInfo')
          wx.reLaunch({ url: '/pages/login/login' })
        }
      }
    })
  }
})