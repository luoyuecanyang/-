// pages/participants/participants.js
Page({
  data: {
    participants: []
  },
  onLoad(options) {
    const activityId = options.id
    if (!activityId) {
      wx.showToast({ title: '参数错误', icon: 'none' })
      return
    }
    this.loadParticipants(activityId)
  },
  async loadParticipants(activityId) {
    wx.showLoading({ title: '加载中' })
    try {
      const res = await wx.cloud.callFunction({
        name: 'getActivityParticipants',
        data: { activityId: parseInt(activityId) }
      })
      wx.hideLoading()
      if (res.result.code === 200) {
        this.setData({ participants: res.result.data })
      } else {
        wx.showToast({ title: res.result.msg, icon: 'none' })
      }
    } catch (err) {
      wx.hideLoading()
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  }
})