import { getLineList } from '../../utils/api'

Page({
  data: {
    // 列表
    list: [],
    page: 1,
    pageSize: 10,
    total: 0,
    finished: false,
    loading: false,
    firstLoad: true,

    // 搜索
    keyword: '',
    departureDate: '',
    filterVisible: false,
    dateLabel: '按出发日期筛选',
  },

  onLoad() {
    this.fetchList()
  },

  onPullDownRefresh() {
    this.setData({ page: 1, list: [], finished: false }, () => {
      this.fetchList().finally(() => wx.stopPullDownRefresh())
    })
  },

  onReachBottom() {
    if (this.data.finished || this.data.loading) return
    this.setData({ page: this.data.page + 1 }, () => this.fetchList(true))
  },

  async fetchList(append) {
    if (this.data.loading) return
    this.setData({ loading: true })
    try {
      var page = this.data.page
      var pageSize = this.data.pageSize
      var keyword = this.data.keyword
      var departureDate = this.data.departureDate || undefined
      var res = await getLineList(page, pageSize, keyword, departureDate)

      var newList = append ? this.data.list.concat(res.list) : res.list

      this.setData({
        list: newList,
        total: res.total,
        finished: newList.length >= res.total,
        firstLoad: false,
      })
    } catch (e) {
      if (!append) {
        this.setData({ list: [], total: 0, firstLoad: false })
      }
    } finally {
      this.setData({ loading: false })
    }
  },

  // ======= 搜索 & 筛选 =======

  onKeywordInput: function (e) {
    var val = e.detail.value
    this.setData({ keyword: val })
    if (this._timer) clearTimeout(this._timer)
    var that = this
    this._timer = setTimeout(function () {
      that.setData({ page: 1, list: [], finished: false }, function () {
        that.fetchList()
      })
    }, 500)
  },

  onClearKeyword: function () {
    this.setData({ keyword: '', page: 1, list: [], finished: false }, this.fetchList)
  },

  onDateChange: function (e) {
    var val = e.detail.value
    this.setData({
      departureDate: val,
      dateLabel: val ? '出发日期：' + val : '按出发日期筛选',
      page: 1, list: [], finished: false
    }, this.fetchList)
  },

  onClearDate: function () {
    this.setData({
      departureDate: '',
      dateLabel: '按出发日期筛选',
      page: 1, list: [], finished: false
    }, this.fetchList)
  },

  toggleFilter: function () {
    this.setData({ filterVisible: !this.data.filterVisible })
  },

  // ======= 导航 =======

  goDetail: function (e) {
    var id = e.currentTarget.dataset.id
    if (id) {
      wx.navigateTo({ url: '/pages/detail/detail?id=' + id })
    }
  },
})
