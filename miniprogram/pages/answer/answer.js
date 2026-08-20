// pages/answer/answer.js
Page({
  data: {
    user: null,
    questionList: [],
    userAnswer: [],
    isSubmit: false,
    rightNum: 0,
    getScore: 0,
    showReview: false
  },

  onShow() {
    this.initData();
  },

  getLocalDate() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  async initData() {
    const user = wx.getStorageSync("userInfo");
    if (!user) return;
    this.setData({ user });

    if (user.role === 1 || user.role === 2) {
      this.setData({ isSubmit: true, questionList: [] });
      return;
    }

    wx.showLoading({ title: "加载题目" });
    try {
      const res = await wx.cloud.callFunction({ name: 'getTodayQuestions' });
      wx.hideLoading();
      if (res.result.code === 200) {
        const questions = res.result.data;
        const today = this.getLocalDate();
        const checkRes = await wx.cloud.callFunction({
          name: 'checkTodayAnswered',
          data: { userId: user.account, date: today }
        }).catch(() => ({ result: { answered: false } }));
        const isSubmit = checkRes.result && checkRes.result.answered === true;
        this.setData({
          questionList: questions,
          userAnswer: new Array(questions.length).fill(-1),
          isSubmit,
          rightNum: 0,
          getScore: 0,
          showReview: false
        });
        if (isSubmit) wx.showToast({ title: "今日已完成答题", icon: "none" });
      } else {
        wx.showToast({ title: "加载失败", icon: "none" });
      }
    } catch (err) {
      wx.hideLoading();
      wx.showToast({ title: "网络错误", icon: "none" });
    }
  },

  onOptionChange(e) {
    if (this.data.isSubmit) return;
    const qidx = e.currentTarget.dataset.qidx;   // 题目索引
    const selectedVal = parseInt(e.detail.value); // 选项索引
    if (isNaN(qidx)) return;
    let userAnswer = [...this.data.userAnswer];
    userAnswer[qidx] = selectedVal;
    this.setData({ userAnswer });
  },

  async submitAnswer() {
    const { user, questionList, userAnswer } = this.data;
    if (userAnswer.includes(-1)) {
      wx.showToast({ title: "请完成所有题目", icon: "none" });
      return;
    }
    wx.showLoading({ title: "提交中" });
    try {
      const res = await wx.cloud.callFunction({
        name: 'submitAnswer',
        data: { userId: user.account, answers: userAnswer, questionList }
      });
      wx.hideLoading();
      if (res.result.code === 200) {
        this.setData({
          isSubmit: true,
          rightNum: res.result.rightNum,
          getScore: res.result.getScore,
          showReview: true
        });
        wx.showToast({ title: "提交成功" });
        const updatedUser = { ...user, integral: (user.integral || 0) + res.result.getScore };
        wx.setStorageSync("userInfo", updatedUser);
      } else {
        wx.showToast({ title: res.result.msg, icon: "none" });
      }
    } catch (err) {
      wx.hideLoading();
      wx.showToast({ title: "提交失败", icon: "none" });
    }
  },

  async resetTodayQuestions() {
    wx.showModal({
      title: '确认刷新',
      content: '此操作将清空所有党员的今日答题记录，是否继续？',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '刷新中' });
          try {
            await wx.cloud.callFunction({ name: 'resetTodayQuestions' });
            wx.hideLoading();
            wx.showToast({ title: '刷新成功' });
            if (this.data.user.role === 3) {
              this.initData();
            }
          } catch (err) {
            wx.hideLoading();
            wx.showToast({ title: '刷新失败', icon: "none" });
          }
        }
      }
    });
  },

  goAddQuestion() {
    wx.navigateTo({ url: '/pages/addQuestion/addQuestion' });
  },
  goBranchAnswerToday() {
    wx.navigateTo({
      url: '/pages/branchAnswerToday/branchAnswerToday'
    })
  }
});