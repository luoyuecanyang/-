// pages/branchAnswerToday/branchAnswerToday.js
Page({
  data: {
    members: [],
    targetDate: '',
    totalCount: 0,
    completedCount: 0,
    completionRate: 0
  },
  onLoad() {
    this.loadData()
  },
  async loadData() {
    const userInfo = wx.getStorageSync('userInfo')
    if (!userInfo || userInfo.role !== 2) {
      wx.showToast({ title: '无权限', icon: 'none' })
      return
    }
    wx.showLoading({ title: '加载中' })
    try {
      const res = await wx.cloud.callFunction({
        name: 'getBranchAnswerToday',
        data: { secretaryAccount: userInfo.account }
      })
      wx.hideLoading()
      if (res.result.code === 200) {
        const members = res.result.data
        const totalCount = members.length
        const completedCount = members.filter(m => m.hasAnswered).length
        const completionRate = totalCount === 0 ? 0 : Math.round(completedCount / totalCount * 100)
        this.setData({
          members,
          targetDate: res.result.targetDate || '',
          totalCount,
          completedCount,
          completionRate
        })
      } else {
        wx.showToast({ title: res.result.msg, icon: 'none' })
      }
    } catch (err) {
      wx.hideLoading()
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  }
})