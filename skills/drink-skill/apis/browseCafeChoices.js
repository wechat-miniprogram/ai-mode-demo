const { getCatalog } = require('../utils/storage.js')
const { RETAIL_PRODUCTS } = require('../data/retail-demo.js')

// Two mutually exclusive, final user-facing result lists: prepared drinks vs packaged retail goods.
async function browseCafeChoices({ category = 'drinks' } = {}) {
  if (category !== 'drinks' && category !== 'retail') {
    return { isError: true, content: [{ type: 'text', text: '请选择现制饮品或零售商品。' }] }
  }
  const drinkItems = category === 'drinks' ? getCatalog().slice(0, 3).map(d => ({
    name: d.name, price: d.price, imageUrl: d.imageUrl,
    pagePath: `/packageDetail/pages/sku-picker?drinkId=${encodeURIComponent(d.id)}`
  })) : []
  const retailItems = category === 'retail' ? RETAIL_PRODUCTS.map(p => ({
    name: p.name, price: p.price, imageUrl: p.imageUrl,
    pagePath: `/packageDetail/pages/retail-item?productId=${encodeURIComponent(p.id)}`
      + `&name=${encodeURIComponent(p.name)}&price=${p.price}&imageUrl=${encodeURIComponent(p.imageUrl)}`
  })) : []
  return {
    isError: false,
    content: [{ type: 'text', text: category === 'drinks' ? '已列出现制饮品。' : '已列出袋装零售商品。' }],
    structuredContent: { category, drinkItems, retailItems },
    handoff: { query: `category=${category}`, payload: { drinkItems, retailItems } }
  }
}

module.exports = browseCafeChoices
