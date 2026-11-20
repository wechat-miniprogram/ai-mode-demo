// 「我的订单」Tab 页
// - 用于验证 handoff 名片指向 tabBar 页面时，基础库走 switchTab（不支持 query）的场景
// - switchTab 不带 query，订单定位信息通过 wx.onAgentHandoff 的 payload 传递（而非 URL query）
// - 每次 onShow 都刷新列表，展示全部本地订单（进行中 / 已支付）

function getOpenid() {
  const userInfo = wx.getStorageSync('userInfo')
  return (userInfo && userInfo.openid) ? userInfo.openid : 'anonymous'
}

function loadOrders() {
  try {
    return wx.getStorageSync(`orders_${getOpenid()}`) || []
  } catch (e) {
    return []
  }
}

function getActiveOrderId() {
  try {
    return wx.getStorageSync(`active_order_${getOpenid()}`) || ''
  } catch (e) {
    return ''
  }
}

// 汇总展示：把订单摘要成「商品数 / 合计 / 状态」供列表展示
function buildSummary(order) {
  const items = Array.isArray(order.items) ? order.items : []
  const names = items.map(it => it.drinkName).filter(Boolean)
  const statusTextMap = { pending: '待补充地址', confirmed: '待支付', paid: '已完成' }
  return {
    orderId: order.orderId,
    summaryText: names.length ? names.join('、') : '（空订单）',
    itemCount: order.itemCount || items.length,
    totalPrice: order.totalPrice || 0,
    status: order.status,
    statusText: statusTextMap[order.status] || order.status || '',
  }
}

Page({
  data: {
    orders: [],
    activeOrderId: '',
    headerPaddingTop: 88,
  },

  onLoad() {
    // 首次进入若携带 wx.onAgentHandoff payload（viewOrder 场景，switchTab 不带 query，
    // 定位信息走 payload），仅用于日志排查/高亮，不影响列表整体展示
    try {
      const app = getApp()
      if (app && app.takeAgentHandoff) {
        const handoff = app.takeAgentHandoff(this.getPageId())
        if (handoff) {
          console.log('[orders] onAgentHandoff payload', handoff)
        }
      }
    } catch (e) {}
  },

  onShow() {
    console.info('@@ pages/orders/orders show')
    this.refreshOrders()
  },

  refreshOrders() {
    const orders = loadOrders()
      .slice()
      .reverse() // 最新的订单在前
      .map(buildSummary)
    this.setData({
      orders,
      activeOrderId: getActiveOrderId(),
    })
  },

  onTapOrder(e) {
    const { orderId } = e.currentTarget.dataset
    if (!orderId) return
    // 普通页内跳转（非 handoff），查看订单详情 / 继续支付
    wx.navigateTo({ url: `/packageDetail/pages/checkout?orderId=${orderId}` })
  },

  onPullDownRefresh() {
    this.refreshOrders()
    wx.stopPullDownRefresh()
  },
})
