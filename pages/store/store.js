// 门店详情页 —— 专门用于验证 pageMeta 名片场景
// 本页不由任何原子接口的 handoff 返回，而是由小程序 AI 根据 page-meta.json 自动匹配生成账号卡片
// 测试要点：
//   1. pageMeta 名片是否正确下发
//   2. 点击名片进入小程序后 query 是否正确携带
//   3. query 中的中文/特殊字符需要自行 decodeURIComponent

// 模拟门店数据
const STORES = [
  { city: '深圳', name: '科技园店', address: '南山区科技园南区 T2 栋 1F', hours: '08:00-22:00', phone: '0755-86001234' },
  { city: '深圳', name: '华强北店', address: '福田区华强北路 3001 号', hours: '07:30-23:00', phone: '0755-83001234' },
  { city: '广州', name: '天河城店', address: '天河区天河路 208 号天河城 B1', hours: '09:00-22:00', phone: '020-85001234' },
  { city: '广州', name: '珠江新城店', address: '天河区珠江东路 6 号', hours: '08:00-21:30', phone: '020-85005678' },
  { city: '上海', name: '陆家嘴店', address: '浦东新区世纪大道 88 号', hours: '07:00-23:00', phone: '021-68001234' },
]

Page({
  data: {
    rawCity: '',       // 原始 query（未 decode）
    rawStoreName: '',  // 原始 query（未 decode）
    city: '',          // decode 后
    storeName: '',     // decode 后
    stores: [],        // 匹配到的门店列表
    noResult: false,
  },

  onLoad(query) {
    const rawCity = query.city || ''
    const rawStoreName = query.storeName || ''

    // ⚠️ 开发者需自行 decodeURIComponent —— 基础库原样透传，不做 decode
    const city = rawCity ? decodeURIComponent(rawCity) : ''
    const storeName = rawStoreName ? decodeURIComponent(rawStoreName) : ''

    console.log('[store] onLoad raw query:', JSON.stringify(query))
    console.log('[store] decoded: city =', city, ', storeName =', storeName)

    // 按 city / storeName 过滤门店
    let results = STORES
    if (city) {
      results = results.filter(s => s.city === city)
    }
    if (storeName) {
      results = results.filter(s => s.name.indexOf(storeName) !== -1)
    }

    this.setData({
      rawCity,
      rawStoreName,
      city,
      storeName,
      stores: results,
      noResult: results.length === 0,
    })
  },
})
