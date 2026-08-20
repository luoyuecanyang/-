// pages/rank/rank.js
Page({
  data: {
    rankList: [],
    myRank: 0,
    maxScore: 0,
    minScore: 0,
    warningScore: 60   // 警戒积分线，可修改为任意数值，例如50、70等
  },
  onShow() {
    // 每次显示页面时，先读取警戒线，再加载排名
    this.loadWarningScore().then(() => {
      this.loadRank()
    })
  },

// 从数据库读取警戒线
async loadWarningScore() {
  try {
    const db = wx.cloud.database()
    const res = await db.collection('config').doc('warningScore').get()
    console.log('读取警戒线结果：', res)
    if (res.data && typeof res.data.value === 'number') {
      this.setData({ warningScore: res.data.value })
    } else {
      this.setData({ warningScore: 60 })
    }
  } catch (err) {
    console.error('读取警戒线失败，使用默认值60', err)
    this.setData({ warningScore: 60 })
  }
},


  async loadRank() {
    const user = wx.getStorageSync("userInfo")
    if (!user) return
    wx.showLoading({ title: "加载排名" })
    try {
      const res = await wx.cloud.callFunction({ name: 'getRanking' })
      wx.hideLoading()
      if (res.result.code === 200) {
        const { rankList, maxScore, minScore } = res.result
        // 假设rankList中每个对象有rank、name、integral、account
        const myRank = rankList.findIndex(item => item.account === user.account) + 1
        this.setData({ rankList, myRank, maxScore, minScore })
      } else {
        wx.showToast({ title: res.result.msg, icon: "none" })
      }
    } catch (err) {
      wx.hideLoading()
      wx.showToast({ title: "加载失败", icon: "none" })
    }
  }
})