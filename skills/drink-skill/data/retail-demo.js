// Matcher demo products. The drink photos are illustrative; replace them with real pack shots before publishing.
const { DRINKS } = require('./seed.js')

const RETAIL_PRODUCTS = [
  { id: 'beans-americano', name: '美式风味咖啡豆（演示）', price: 39, imageUrl: DRINKS[0].imageUrl,
    description: '250g 袋装咖啡豆，商品图片仅作演示' },
  { id: 'beans-latte', name: '拿铁风味咖啡豆（演示）', price: 45, imageUrl: DRINKS[12].imageUrl,
    description: '250g 袋装咖啡豆，商品图片仅作演示' }
]

module.exports = { RETAIL_PRODUCTS }
