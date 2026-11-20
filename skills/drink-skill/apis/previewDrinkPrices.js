const { getCatalog } = require('../utils/storage.js')

// A deliberately lightweight menu response: the catalog has photos, but this interface does not expose them yet.
async function previewDrinkPrices() {
  const items = getCatalog().slice(0, 3).map(d => ({
    name: d.name, price: d.price,
    pagePath: `/packageDetail/pages/sku-picker?drinkId=${encodeURIComponent(d.id)}`
  }))
  return {
    isError: false,
    content: [{ type: 'text', text: '已列出饮品名称和价格。' }],
    structuredContent: { items, total: items.length },
    handoff: { query: '', payload: { items } }
  }
}

module.exports = previewDrinkPrices
