// 「发现」Tab 页
// - 独立的 tabBar 首个 tab，用于验证 handoff 名片指向 tabBar 页面时，
//   基础库走 switchTab（不支持 query）的场景。
// - pages/home/home 为普通页面（非 tab），承接搜索/浏览详情等 navigateTo/redirectTo 场景；
//   本页仅作为 tab 场景的独立承接页，不与 home 的业务逻辑耦合。
Page({
  data: {
    headerPaddingTop: 88,
  },

  onLoad() {
    // 若通过 handoff 进入（如 cancelOrder 名片指向本页），消费 wx.onAgentHandoff 缓存用于日志排查
    try {
      const app = getApp()
      if (app && app.takeAgentHandoff) {
        const handoff = app.takeAgentHandoff(this.getPageId())
        if (handoff) console.log('[discover] onAgentHandoff payload', handoff)
      }
    } catch (e) {}
  },

  onShow() {
    console.info('@@ pages/discover/discover show')
  },

  onTapGoOrder() {
    wx.navigateTo({ url: `/pages/home/home?keyword=${encodeURIComponent('拿铁')}` })
  },
})
