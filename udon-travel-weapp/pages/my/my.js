import { getMyOrders } from '../../utils/api'

var app = getApp()

Page({
  data: {
    userInfo: { avatar: '👤', nickname: '旅行用户' },
    tabs: [
      { key: -1, label: '全部' },
      { key: 0, label: '待支付' },
      { key: 1, label: '已支付' },
      { key: 2, label: '已核销' },
      { key: 3, label: '已取消' },
    ],
    activeTab: -1,
    emptyMsg: '快去首页预订线路吧',
    orders: [],
    page: 1,
    pageSize: 10,
    total: 0,
    finished: false,
    loading: false,
    firstLoad: true,
    userId: '',
    userIdShort: '',
  },

  onLoad: function () {
    var uid = app.getUserId()
    var short = uid ? uid.slice(0, 16) + '…' : ''
    this.setData({ userId: uid, userIdShort: short }, this.fetchOrders)
  },

  onShow: function () {
    if (!this.data.firstLoad) {
      this.setData({ page: 1, orders: [], finished: false }, this.fetchOrders)
    }
  },

  onPullDownRefresh: function () {
    this.setData({ page: 1, orders: [], finished: false }, function () {
      this.fetchOrders().finally(function () { wx.stopPullDownRefresh() })
    }.bind(this))
  },

  onReachBottom: function () {
    if (this.data.finished || this.data.loading) return
    this.setData({ page: this.data.page + 1 }, this.fetchOrders)
  },

  onTabChange: function (e) {
    var tab = Number(e.currentTarget.dataset.key)
    if (tab === this.data.activeTab) return
    this.setData({ activeTab: tab, page: 1, orders: [], finished: false, emptyMsg: this._emptyMsg(tab) }, this.fetchOrders)
  },

  _emptyMsg: function (tab) {
    if (tab === -1) return '快去首页预订线路吧'
    if (tab === 0) return '没有待支付的订单'
    if (tab === 1) return '暂无已支付订单'
    if (tab === 2) return '暂无已核销订单'
    return '暂无已取消订单'
  },

  fetchOrders: async function (append) {
    if (this.data.loading) return
    this.setData({ loading: true })

    try {
      var userId = this.data.userId
      var page = this.data.page
      var pageSize = this.data.pageSize
      var activeTab = this.data.activeTab
      var status = activeTab === -1 ? undefined : activeTab
      var res = await getMyOrders(userId, page, pageSize, status, false)

      var newList = append ? this.data.orders.concat(res.list) : res.list

      this.setData({
        orders: newList,
        total: res.total,
        finished: newList.length >= res.total,
        firstLoad: false,
      })
    } catch (e) {
      if (!append) {
        this.setData({ orders: [], total: 0, firstLoad: false })
      }
    } finally {
      this.setData({ loading: false })
    }
  },

  goPay: function (e) {
    var no = e.currentTarget.dataset.orderNo
    var amt = e.currentTarget.dataset.amount
    wx.navigateTo({
      url: '/pages/pay/pay?orderNo=' + no + '&totalAmount=' + amt,
    })
  },
})
