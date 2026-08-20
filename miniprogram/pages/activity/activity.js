// pages/activity/activity.js
Page({
  data: {
    user: null,
    tab: 1,
    canSignList: [],
    myList: [],
    allList: []
  },

  onShow() {
    this.refreshData()
  },

  refreshData() {
    const user = wx.getStorageSync("userInfo")
    if (!user) return
    this.setData({ user })
    wx.showLoading({ title: "加载活动" })
    wx.cloud.callFunction({
      name: 'getActivities',
      data: { userId: user.account }
    }).then(res => {
      wx.hideLoading()
      if (res.result.code === 200) {
        let allList = res.result.data
        const now = Date.now()
        console.log('当前时间戳:', now, new Date(now))

        allList = allList.map(act => {
          // 安全解析本地时间字符串 "YYYY-MM-DD HH:mm"
          const signStart = this.parseLocalTime(act.signStartTime)
          const activityStart = this.parseLocalTime(act.startTime)
          let canSign = false
          let statusText = ''

          if (act.registered) {
            statusText = '已参与'
          } else if (isNaN(signStart) || isNaN(activityStart)) {
            statusText = '时间格式错误'
          } else if (now < signStart) {
            statusText = '报名未开始'
          } else if (now >= activityStart) {
            statusText = '活动已结束'
          } else if (act.signList && act.signList.length >= act.maxUsers) {
            statusText = '已满员'
          } else {
            canSign = true
            statusText = '可报名'
          }
          return { ...act, canSign, statusText }
        })

        const canSignList = allList.filter(item => item.canSign)
        const myList = allList.filter(item => item.registered)
        console.log('canSignList状态:', canSignList.map(i => ({ title: i.title, statusText: i.statusText })))
        this.setData({ allList, canSignList, myList })
      } else {
        wx.showToast({ title: res.result.msg, icon: "none" })
      }
    }).catch(() => {
      wx.hideLoading()
      wx.showToast({ title: "加载失败", icon: "none" })
    })
  },

  // 解析 "YYYY-MM-DD HH:mm" 为本地时间戳（毫秒）
  parseLocalTime(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return NaN
    const [datePart, timePart] = dateStr.split(' ')
    if (!datePart || !timePart) return NaN
    const [year, month, day] = datePart.split('-').map(Number)
    const [hour, minute] = timePart.split(':').map(Number)
    const localDate = new Date(year, month - 1, day, hour, minute)
    return localDate.getTime()
  },

  switchTab(e) {
    const tab = parseInt(e.currentTarget.dataset.tab)
    this.setData({ tab })
  },

  showAddModal() {
    wx.navigateTo({ url: "/pages/addActivity/addActivity" })
  },

  signUp(e) {
    const index = e.currentTarget.dataset.index
    const activity = this.data.canSignList[index]
    if (!activity.canSign) {
      wx.showToast({ title: activity.statusText, icon: "none" })
      return
    }
    const user = this.data.user
    wx.showLoading({ title: "报名中" })
    wx.cloud.callFunction({
      name: 'registerActivity',
      data: { userId: user.account, activityId: activity.id }
    }).then(res => {
      wx.hideLoading()
      if (res.result.code === 200) {
        wx.showToast({ title: "报名成功" })
        this.refreshData()
      } else {
        wx.showToast({ title: res.result.msg, icon: "none" })
      }
    }).catch(() => {
      wx.hideLoading()
      wx.showToast({ title: "报名失败", icon: "none" })
    })
  },
  viewParticipants(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    wx.navigateTo({
      url: `/pages/participants/participants?id=${id}`
    })
  }
})