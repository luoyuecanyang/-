// pages/index/index.js
Page({
  data: {
    userInfo: {},
    bannerList: [],
    activityBg: '',
    answerBg: '',
    rankBg: '',
    personalBg: ''
  },
  onShow() {
    this.setData({ userInfo: wx.getStorageSync("userInfo") || {} })
    this.loadBanners()
    this.loadCardBgImages()
  },
  async loadBanners() {
    const fileIDs = [
      'cloud://cloudbase-d4gwx7bh5919e8e4c.636c-cloudbase-d4gwx7bh5919e8e4c-1437632833/1.jpg',
      'cloud://cloudbase-d4gwx7bh5919e8e4c.636c-cloudbase-d4gwx7bh5919e8e4c-1437632833/2.jpg'
    ]
    wx.showLoading({ title: '加载中' })
    try {
      const res = await wx.cloud.callFunction({
        name: 'getTempFileURL',
        data: { fileIDList: fileIDs }
      })
      if (res.result && res.result.fileList) {
        this.setData({ bannerList: res.result.fileList.map(item => item.tempFileURL) })
      }
    } catch (err) { console.error(err) }
    wx.hideLoading()
  },

  async loadCardBgImages() {
    const fileIDs = [
      'cloud://cloudbase-d4gwx7bh5919e8e4c.636c-cloudbase-d4gwx7bh5919e8e4c-1437632833/a.png',
      'cloud://cloudbase-d4gwx7bh5919e8e4c.636c-cloudbase-d4gwx7bh5919e8e4c-1437632833/b.png',
      'cloud://cloudbase-d4gwx7bh5919e8e4c.636c-cloudbase-d4gwx7bh5919e8e4c-1437632833/d.png',
      'cloud://cloudbase-d4gwx7bh5919e8e4c.636c-cloudbase-d4gwx7bh5919e8e4c-1437632833/c.png'
    ]
    try {
      const res = await wx.cloud.callFunction({
        name: 'getTempFileURL',
        data: { fileIDList: fileIDs }
      })
      if (res.result && res.result.fileList) {
        this.setData({
          activityBg: res.result.fileList[0].tempFileURL,
          answerBg: res.result.fileList[1].tempFileURL,
          rankBg: res.result.fileList[2].tempFileURL,
          personalBg: res.result.fileList[3].tempFileURL
        })
      }
    } catch (err) {
      console.error(err)
    }
  },

  goActivity() { wx.navigateTo({ url: '/pages/activity/activity' }) },
  goAnswer() { wx.navigateTo({ url: '/pages/answer/answer' }) },
  goRank() { wx.navigateTo({ url: '/pages/rank/rank' }) },
  goPersonal() { wx.switchTab({ url: '/pages/personal/personal' }) }
})