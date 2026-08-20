// pages/addQuestion/addQuestion.js
Page({
  data: {
    title: '',
    options: ['', ''],  // 默认两个空选项
    correctIndex: 0,
    score: '2'
  },

  onTitleInput(e) {
    this.setData({ title: e.detail.value })
  },

  onOptionInput(e) {
    const idx = e.currentTarget.dataset.index
    const val = e.detail.value
    let options = [...this.data.options]
    options[idx] = val
    this.setData({ options })
  },

  addOption() {
    let options = [...this.data.options]
    options.push('')
    this.setData({ options })
  },

  removeOption(e) {
    let idx = e.currentTarget.dataset.index
    let options = [...this.data.options]
    if (options.length <= 2) {
      wx.showToast({ title: '至少保留2个选项', icon: 'none' })
      return
    }
    options.splice(idx, 1)
    let correctIndex = this.data.correctIndex
    if (correctIndex >= options.length) correctIndex = options.length - 1
    this.setData({ options, correctIndex })
  },

  onCorrectChange(e) {
    this.setData({ correctIndex: parseInt(e.detail.value) })
  },

  onScoreInput(e) {
    this.setData({ score: e.detail.value })
  },

  async submitQuestion() {
    const { title, options, correctIndex, score } = this.data
    if (!title.trim()) {
      wx.showToast({ title: '请输入题目', icon: 'none' })
      return
    }
    const validOptions = options.filter(opt => opt.trim() !== '')
    if (validOptions.length < 2) {
      wx.showToast({ title: '至少需要2个有效选项', icon: 'none' })
      return
    }
    const scoreNum = parseInt(score) || 2
    const user = wx.getStorageSync('userInfo')
    if (!user || (user.role !== 1 && user.role !== 2)) {
      wx.showToast({ title: '无权限', icon: 'none' })
      return
    }
    wx.showLoading({ title: '添加中' })
    try {
      const res = await wx.cloud.callFunction({
        name: 'addQuestion',
        data: {
          title: title.trim(),
          options: validOptions,
          answer: correctIndex,
          score: scoreNum,
          operatorRole: user.role
        }
      })
      wx.hideLoading()
      if (res.result.code === 200) {
        wx.showToast({ title: '添加成功' })
        setTimeout(() => wx.navigateBack(), 1500)
      } else {
        wx.showToast({ title: res.result.msg, icon: 'none' })
      }
    } catch (err) {
      wx.hideLoading()
      wx.showToast({ title: '添加失败', icon: 'none' })
    }
  }
})