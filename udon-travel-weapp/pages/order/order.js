import { getLineDetail, createOrder } from '../../utils/api'

var app = getApp()

Page({
  data: {
    line: null,
    loading: true,
    loadError: false,
    ticketType: 1,
    quantity: 1,
    contactName: '',
    contactPhone: '',
    phoneHint: '',
    unitPrice: 0,
    unitPriceDisp: '0.00',
    lineTotalDisp: '0.00',
    totalAmount: '0.00',
    submitting: false,
  },

  onLoad: function (options) {
    var ticketType = Number(options.ticketType || 1)
    var quantity = Math.max(1, Number(options.quantity || 1))
    this.setData({ ticketType: ticketType, quantity: quantity })

    if (options.lineId) {
      this.fetchLine(options.lineId)
    } else {
      this.setData({ loading: false, loadError: true })
    }
  },

  fetchLine: async function (id) {
    this.setData({ loading: true, loadError: false })
    try {
      var line = await getLineDetail(id, false)
      this.setData({ line: line }, this.calcTotal)
    } catch (e) {
      this.setData({ loadError: true })
    } finally {
      this.setData({ loading: false })
    }
  },

  retry: function () {
    var pages = getCurrentPages()
    var page = pages[pages.length - 1]
    if (page.options && page.options.lineId) {
      this.fetchLine(page.options.lineId)
    }
  },

  // ======= 选择 =======

  onTicketChange: function (e) {
    var t = Number(e.currentTarget.dataset.type)
    if (t === this.data.ticketType) return
    this.setData({ ticketType: t }, this.calcTotal)
  },

  onQtyPlus: function () {
    var max = Math.min(this.data.line ? this.data.line.stock : 999, 999)
    if (this.data.quantity >= max) {
      wx.showToast({ title: '最多购买 ' + max + ' 张', icon: 'none' })
      return
    }
    this.setData({ quantity: this.data.quantity + 1 }, this.calcTotal)
  },

  onQtyMinus: function () {
    if (this.data.quantity <= 1) return
    this.setData({ quantity: this.data.quantity - 1 }, this.calcTotal)
  },

  onQtyInput: function (e) {
    var num = parseInt(e.detail.value, 10)
    if (isNaN(num) || num < 1) num = 1
    var max = Math.min(this.data.line ? this.data.line.stock : 999, 999)
    if (num > max) num = max
    this.setData({ quantity: num }, this.calcTotal)
  },

  // ======= 表单 =======

  onNameInput: function (e) {
    this.setData({ contactName: e.detail.value })
  },

  onPhoneInput: function (e) {
    var val = e.detail.value.replace(/\D/g, '')
    var phone = val.slice(0, 11)
    var phoneHint = ''
    if (phone.length > 0 && phone.length < 11) {
      phoneHint = '手机号为 11 位数字'
    } else if (phone.length === 11 && !/^1[3-9]/.test(phone)) {
      phoneHint = '手机号需以 13~19 开头'
    }
    this.setData({ contactPhone: phone, phoneHint: phoneHint })
  },

  clearName: function () {
    this.setData({ contactName: '' })
  },

  clearPhone: function () {
    this.setData({ contactPhone: '', phoneHint: '' })
  },

  // ======= 计算 =======

  calcTotal: function () {
    var line = this.data.line
    if (!line) return
    var ticketType = this.data.ticketType
    var quantity = this.data.quantity
    var unitPrice = ticketType === 1 ? Number(line.adultPrice) : Number(line.childPrice)
    var totalAmount = (unitPrice * quantity).toFixed(2)

    this.setData({
      unitPrice: unitPrice,
      unitPriceDisp: unitPrice.toFixed(2),
      lineTotalDisp: (unitPrice * quantity).toFixed(2),
      totalAmount: totalAmount,
    })
  },

  // ======= 提交 =======

  submitOrder: async function () {
    var contactName = this.data.contactName
    var contactPhone = this.data.contactPhone
    var line = this.data.line
    var ticketType = this.data.ticketType
    var quantity = this.data.quantity
    var totalAmount = this.data.totalAmount

    if (!contactName.trim()) {
      wx.showToast({ title: '请填写联系人姓名', icon: 'none', duration: 1800 })
      return
    }

    if (contactName.trim().length > 32) {
      wx.showToast({ title: '姓名不超过 32 个字', icon: 'none' })
      return
    }

    if (!/^1[3-9]\d{9}$/.test(contactPhone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none', duration: 1800 })
      return
    }

    if (!line || line.stock <= 0) {
      wx.showToast({ title: '该线路已售罄', icon: 'none' })
      return
    }

    this.setData({ submitting: true })

    try {
      var userId = app.getUserId()
      var order = await createOrder({
        lineId: line.id,
        userId: userId,
        ticketType: ticketType,
        quantity: quantity,
        contactName: contactName.trim(),
        contactPhone: contactPhone,
      }, true)

      wx.redirectTo({
        url: '/pages/pay/pay?orderNo=' + order.orderNo + '&totalAmount=' + (order.totalAmount || totalAmount),
      })
    } catch (e) {
      // api.js 已 toast
    } finally {
      this.setData({ submitting: false })
    }
  },
})
