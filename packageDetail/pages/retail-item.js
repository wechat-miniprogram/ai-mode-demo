Page({
  data: { product: null },
  onLoad(query) {
    const price = Number(query.price)
    this.setData({ product: query.productId && query.name && Number.isFinite(price) ? {
      name: decodeURIComponent(query.name), price,
      imageUrl: decodeURIComponent(query.imageUrl || ''),
      description: '演示商品详情；展示内容来自列表页链接'
    } : null })
  }
})
