Page({
  data: {
    userInfo: {},
    newName: "",
    newPhone: ""
  },

  onLoad() {
    const userInfo = wx.getStorageSync("userInfo") || {};
    this.setData({
      userInfo,
      newName: userInfo.name || "",
      newPhone: userInfo.phone || ""
    });
  },

  setName(e) {
    this.setData({ newName: e.detail.value.trim() });
  },

  setPhone(e) {
    this.setData({ newPhone: e.detail.value.trim() });
  },

  saveInfo() {
    const { userInfo, newName, newPhone } = this.data;

    if (!newName) {
      wx.showToast({ title: "姓名不能为空", icon: "none" });
      return;
    }
    const phoneReg = /^1[3-9]\d{9}$/;
    if (newPhone && !phoneReg.test(newPhone)) {
      wx.showToast({ title: "请输入合法的11位手机号", icon: "none" });
      return;
    }

    wx.showLoading({ title: "保存中" });
    wx.cloud.callFunction({
      name: 'updateUserInfo',
      data: {
        account: userInfo.account,
        name: newName,
        phone: newPhone
      }
    }).then(res => {
      wx.hideLoading();
      if (res.result.code === 200) {
        // 更新本地缓存
        const updatedUser = { ...userInfo, name: newName, phone: newPhone };
        wx.setStorageSync("userInfo", updatedUser);
        wx.showToast({ title: "修改成功" });
        setTimeout(() => wx.navigateBack(), 1000);
      } else {
        wx.showToast({ title: res.result.msg, icon: "none" });
      }
    }).catch(err => {
      wx.hideLoading();
      wx.showToast({ title: "保存失败", icon: "none" });
      console.error(err);
    });
  }
});