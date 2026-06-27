import { getLineDetail } from '../../utils/api'

Page({
  data: {
    line: null,
    loading: true,
    loadError: false,
    ticketType: 1,
    quantity: 1,
    favorited: false,
    // 预计算展示字符串
    totalInt: '0',
    totalDec: '00',
    bottomInt: '0',
    bottomDec: '00',
    bottomLabel: '成人票',
  },

  onLoad: function (options) {
    if (options.id) {
      this.fetchDetail(options.id)
    } else {
      this.setData({ loading: false, loadError: true })
    }
  },

  onShareAppMessage: function () {
    var line = this.data.line
    return {
      title: line ? line.name : '乌东文旅',
      path: line ? '/pages/detail/detail?id=' + line.id : '/pages/index/index',
    }
  },

  fetchDetail: async function (id) {
    this.setData({ loading: true, loadError: false })
    try {
      var line = await getLineDetail(id, false)
      this.setData({ line: line, loading: false }, this.calcPrice)
    } catch (e) {
      this.setData({ loading: false, loadError: true })
    }
  },

  retry: function () {
    var pages = getCurrentPages()
    var page = pages[pages.length - 1]
    if (page.options && page.options.id) {
      this.fetchDetail(page.options.id)
    }
  },

  // ======= 价格计算 =======

  calcPrice: function () {
    var line = this.data.line
    var ticketType = this.data.ticketType
    var quantity = this.data.quantity
    if (!line) return

    var unitPrice = ticketType === 1 ? Number(line.adultPrice) : Number(line.childPrice)
    var total = unitPrice * quantity
    var totalStr = total.toFixed(2)
    var dotIdx = totalStr.indexOf('.')
    var ti = totalStr.slice(0, dotIdx)
    var td = totalStr.slice(dotIdx + 1)
    var label = ticketType === 1 ? '成人票' : '儿童票'

    this.setData({
      totalInt: ti,
      totalDec: td,
      bottomInt: ti,
      bottomDec: td,
      bottomLabel: label,
    })
  },

  // ======= 交互 =======

  onTicketChange: function (e) {
    var t = Number(e.currentTarget.dataset.type)
    if (t === this.data.ticketType) return
    this.setData({ ticketType: t }, this.calcPrice)
  },

  onQtyMinus: function () {
    if (this.data.quantity <= 1) return
    this.setData({ quantity: this.data.quantity - 1 }, this.calcPrice)
  },

  onQtyPlus: function () {
    var max = Math.min(this.data.line ? this.data.line.stock : 999, 999)
    if (this.data.quantity >= max) {
      wx.showToast({ title: '最多购买 ' + max + ' 张', icon: 'none' })
      return
    }
    this.setData({ quantity: this.data.quantity + 1 }, this.calcPrice)
  },

  onQtyInput: function (e) {
    var num = parseInt(e.detail.value, 10)
    if (isNaN(num) || num < 1) num = 1
    var max = Math.min(this.data.line ? this.data.line.stock : 999, 999)
    if (num > max) num = max
    this.setData({ quantity: num }, this.calcPrice)
  },

  toggleFavorite: function () {
    var f = !this.data.favorited
    wx.showToast({ title: f ? '已收藏' : '已取消收藏', icon: 'none', duration: 1200 })
    this.setData({ favorited: f })
  },

  previewCover: function () {
    var url = this.data.line && this.data.line.coverImage
    if (!url) return
    wx.previewImage({ urls: [url], current: url })
  },

  goOrder: function () {
    var line = this.data.line
    if (!line || line.stock === 0) return
    var ticketType = this.data.ticketType
    var quantity = this.data.quantity
    wx.navigateTo({
      url: '/pages/order/order?lineId=' + line.id + '&ticketType=' + ticketType + '&quantity=' + quantity,
    })
  },

  goBack: function () {
    wx.navigateBack({ delta: 1 })
  },
})
