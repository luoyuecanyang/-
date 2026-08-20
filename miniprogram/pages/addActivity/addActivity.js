// pages/addActivity/addActivity.js
Page({
  data: {
    title: "", content: "",location: "", maxUsers: "", integral: "",
    signStartDate: "", signStartTime: "",
    startDate: "", startTime: "",
    endDate: "", endTime: ""
  },
  onLoad() {
    const user = wx.getStorageSync("userInfo")
    if (user.role !== 1 && user.role !== 2) {
      wx.showToast({ title: "无权限", icon: "none" })
      wx.navigateBack()
    }
    this.initDefaultTime()
  },
  initDefaultTime() {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    const today = `${year}-${month}-${day}`
    // 报名开始时间：当前时间+10分钟
    const signStart = new Date(now.getTime() + 10 * 60 * 1000)
    const signHour = String(signStart.getHours()).padStart(2, '0')
    const signMin = String(signStart.getMinutes()).padStart(2, '0')
    const signTime = `${signHour}:${signMin}`
    // 活动开始时间：报名开始+1小时
    const actStart = new Date(signStart.getTime() + 60 * 60 * 1000)
    const startHour = String(actStart.getHours()).padStart(2, '0')
    const startMin = String(actStart.getMinutes()).padStart(2, '0')
    const startTime = `${startHour}:${startMin}`
    // 活动结束时间：活动开始+1小时
    const actEnd = new Date(actStart.getTime() + 60 * 60 * 1000)
    const endHour = String(actEnd.getHours()).padStart(2, '0')
    const endMin = String(actEnd.getMinutes()).padStart(2, '0')
    const endTime = `${endHour}:${endMin}`

    this.setData({
      signStartDate: today, signStartTime: signTime,
      startDate: today, startTime: startTime,
      endDate: today, endTime: endTime
    })
  },
  onSignStartDateChange(e) { this.setData({ signStartDate: e.detail.value }) },
  onSignStartTimeChange(e) { this.setData({ signStartTime: e.detail.value }) },
  onStartDateChange(e) { this.setData({ startDate: e.detail.value }) },
  onStartTimeChange(e) { this.setData({ startTime: e.detail.value }) },
  onEndDateChange(e) { this.setData({ endDate: e.detail.value }) },
  onEndTimeChange(e) { this.setData({ endTime: e.detail.value }) },
  setTitle(e) { this.setData({ title: e.detail.value }) },
  setContent(e) { this.setData({ content: e.detail.value }) },
  setMaxUsers(e) { this.setData({ maxUsers: e.detail.value }) },
  setIntegral(e) { this.setData({ integral: e.detail.value }) },
  setLocation(e) {
    this.setData({ location: e.detail.value })
  },

  async submitActivity() {
    const { title, content,location, maxUsers, integral,
            signStartDate, signStartTime, startDate, startTime, endDate, endTime } = this.data
    if (!title || !content || !maxUsers || !integral) {
      wx.showToast({ title: "请填写完整", icon: "none" })
      return
    }
    const signStart = new Date(`${signStartDate} ${signStartTime}`).getTime()
    const activityStart = new Date(`${startDate} ${startTime}`).getTime()
    const activityEnd = new Date(`${endDate} ${endTime}`).getTime()
    if (signStart >= activityStart) {
      wx.showToast({ title: "活动开始时间必须晚于报名开始时间", icon: "none" })
      return
    }
    if (activityStart >= activityEnd) {
      wx.showToast({ title: "活动结束时间必须晚于活动开始时间", icon: "none" })
      return
    }
    wx.showLoading({ title: "发布中" })
    try {
      const res = await wx.cloud.callFunction({
        name: 'publishActivity',
        data: {
          title, content,location,
          signStartTime: `${signStartDate} ${signStartTime}`,
          startTime: `${startDate} ${startTime}`,
          endTime: `${endDate} ${endTime}`,
          maxUsers: Number(maxUsers),
          integral: Number(integral),
          publisherId: wx.getStorageSync("userInfo").account
        }
      })
      wx.hideLoading()
      if (res.result.code === 200) {
        wx.showToast({ title: "发布成功" })
        setTimeout(() => wx.navigateBack(), 1500)
      } else {
        wx.showToast({ title: res.result.msg, icon: "none" })
      }
    } catch (err) {
      wx.hideLoading()
      wx.showToast({ title: "发布失败", icon: "none" })
    }
  }
})