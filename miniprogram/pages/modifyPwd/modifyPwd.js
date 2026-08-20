Page({
  data: {
    userInfo: {},
    oldPwd: "",
    newPwd: "",
    confirmPwd: ""
  },

  onLoad() {
    const userInfo = wx.getStorageSync("userInfo") || {};
    this.setData({ userInfo });
  },

  setOldPwd(e) { this.setData({ oldPwd: e.detail.value }) },
  setNewPwd(e) { this.setData({ newPwd: e.detail.value }) },
  setConfirmPwd(e) { this.setData({ confirmPwd: e.detail.value }) },

  saveNewPwd() {
    const { userInfo, oldPwd, newPwd, confirmPwd } = this.data;

    if (!oldPwd || !newPwd || !confirmPwd) {
      wx.showToast({ title: "请填写完整", icon: "none" });
      return;
    }
    if (newPwd !== confirmPwd) {
      wx.showToast({ title: "新密码不一致", icon: "none" });
      return;
    }

    wx.showLoading({ title: "修改中" });
    wx.cloud.callFunction({
      name: 'changePassword',
      data: {
        account: userInfo.account,
        oldPwd: oldPwd,
        newPwd: newPwd
      }
    }).then(res => {
      wx.hideLoading();
      if (res.result.code === 200) {
        wx.showToast({ title: "修改成功，请重新登录" });
        setTimeout(() => {
          wx.removeStorageSync("userInfo");
          wx.reLaunch({ url: "/pages/login/login" });
        }, 1500);
      } else {
        wx.showToast({ title: res.result.msg, icon: "none" });
      }
    }).catch(err => {
      wx.hideLoading();
      wx.showToast({ title: "修改失败", icon: "none" });
      console.error(err);
    });
  }
});