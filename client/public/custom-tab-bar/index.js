Component({
  data: {
    selected: 0,
    list: [
      { pagePath: '/pages/today/index', text: '今日' },
      { pagePath: '/pages/record/index', text: '记录' },
      { pagePath: '/pages/coach/index', text: '教练' },
      { pagePath: '/pages/report/index', text: '报告' },
      { pagePath: '/pages/mine/index', text: '我的' }
    ]
  },
  lifetimes: {
    attached() {
      this.updateSelected()
    }
  },
  pageLifetimes: {
    show() {
      this.updateSelected()
    }
  },
  methods: {
    updateSelected() {
      const pages = getCurrentPages()
      const route = pages.length ? pages[pages.length - 1].route : ''
      const selected = this.data.list.findIndex((item) => item.pagePath === `/${route}`)
      if (selected >= 0 && selected !== this.data.selected) {
        this.setData({ selected })
      }
    },
    switchTab(event) {
      const index = Number(event.currentTarget.dataset.index)
      const target = this.data.list[index]
      if (!target || index === this.data.selected) return
      wx.switchTab({ url: target.pagePath })
    }
  }
})
