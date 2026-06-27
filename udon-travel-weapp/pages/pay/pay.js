Page({
  data: {
    orderNo: '',
    totalAmount: '0.00',
    countdown: 15 * 60,
    displayTime: '15:00',
    expired: false,
    paying: false,
    paid: false,
    timer: null,
    btnText: '确认支付 ¥0.00',       // 预计算按钮文字
  },

  onLoad: function (options) {
    var amt = Number(options.totalAmount || 0).toFixed(2)
    this.setData({
      orderNo: options.orderNo || '',
      totalAmount: amt,
      btnText: '确认支付 ¥' + amt,
    })
    this.startCountdown()
  },

  updateBtn: function () {
    if (this.data.paying) {
      this.setData({ btnText: '支付中…' })
    } else if (this.data.expired) {
      this.setData({ btnText: '支付已超时' })
    } else {
      this.setData({ btnText: '确认支付 ¥' + this.data.totalAmount })
    }
  },

  onUnload: function () {
    if (this.data.timer) {
      clearInterval(this.data.timer)
      this.data.timer = null
    }
  },

  startCountdown: function () {
    if (this.data.timer) clearInterval(this.data.timer)

    var that = this
    var timer = setInterval(function () {
      var left = that.data.countdown - 1

      if (left <= 0) {
        clearInterval(timer)
        that.setData({ countdown: 0, displayTime: '00:00', expired: true, btnText: '支付已超时' })
        return
      }

      var mm = String(Math.floor(left / 60))
      var ss = String(left % 60)
      if (mm.length < 2) mm = '0' + mm
      if (ss.length < 2) ss = '0' + ss

      that.setData({ countdown: left, displayTime: mm + ':' + ss })
    }, 1000)

    this.setData({ timer: timer })
  },

  handlePay: function () {
    var that = this
    this.setData({ paying: true, btnText: '支付中…' })

    setTimeout(function () {
      if (that.data.timer) clearInterval(that.data.timer)
      that.setData({ paying: false, paid: true })
    }, 1500)
  },

  goOrders: function () {
    wx.switchTab({ url: '/pages/my/my' })
  },

  goHome: function () {
    wx.switchTab({ url: '/pages/index/index' })
  },
})
