/**
 * outputSchema 校验用例（本地单测，无需编译）
 *
 * 用法：
 *   node tools/schema-check/check.js
 *   node tools/schema-check/check.js searchDrinksV6      # 只跑指定接口
 *
 * 数据来源（二选一）：
 *   1. 默认：用 data/seed.js 复现 apis/searchDrinks.js 的返回结构（纯函数，无需 wx 环境）
 *   2. 真实返回：把一次原子接口返回的 structuredContent 粘进 tools/schema-check/fixtures/*.json，
 *      支持两种格式：
 *        { "structuredContent": { ... } }        // 整包返回值
 *        { ... }                                 // 直接就是 structuredContent
 *      fixtures 目录存在文件时，自动优先使用真实返回。
 *
 * 校验器：优先用 ajv（标准 JSON Schema draft-07 语义），未安装则回退内置精简校验器。
 * 注意：这里只验证「返回值 ↔ schema 是否一致」，运行时（agent-runtime）实际实现哪些关键字、
 * 报错后如何处理，仍需真机确认。
 */
const fs = require('fs')
const path = require('path')

const args = process.argv.slice(2)
const ROOT = path.resolve(__dirname, '../..')
const MCP_PATH = path.join(ROOT, 'skills/drink-skill/mcp.json')
const FIXTURE_DIR = path.join(__dirname, 'fixtures')

const mcp = JSON.parse(fs.readFileSync(MCP_PATH, 'utf8'))

// ---------- 校验器 ----------

function loadAjv() {
  const candidates = ['ajv', process.env.AJV_PATH, '/tmp/schema-check/node_modules/ajv'].filter(Boolean)
  for (const c of candidates) {
    try {
      const Ajv = require(c)
      const ajv = new Ajv({ allErrors: true, strict: false })
      return {
        name: 'ajv (draft-07)',
        validate(schema, data) {
          const v = ajv.compile(schema)
          const ok = v(data)
          return { ok, errors: v.errors || [] }
        }
      }
    } catch (e) { /* 尝试下一个 */ }
  }
  return null
}

/** 零依赖回退：覆盖 type/properties/required/items/enum/additionalProperties/minItems */
function miniValidate(schema, data, pointer = '', errors = []) {
  if (!schema || typeof schema !== 'object') return { ok: true, errors }

  const types = Array.isArray(schema.type) ? schema.type : schema.type ? [schema.type] : []
  if (types.length) {
    const actual = data === null ? 'null' : Array.isArray(data) ? 'array' : typeof data
    const ok = types.some(t => (t === 'integer' ? typeof data === 'number' && Number.isInteger(data) : t === actual))
    if (!ok) {
      errors.push({ instancePath: pointer || '/', message: `type 期望 ${types.join('|')}，实际 ${actual}` })
      return { ok: false, errors }
    }
  }

  if (typeof data === 'object' && data !== null && !Array.isArray(data)) {
    for (const key of schema.required || []) {
      if (!(key in data)) errors.push({ instancePath: pointer || '/', message: `缺少 required 字段 ${key}` })
    }
    const props = schema.properties || {}
    for (const key of Object.keys(data)) {
      if (props[key]) miniValidate(props[key], data[key], `${pointer}/${key}`, errors)
      else if (schema.additionalProperties === false) {
        errors.push({ instancePath: `${pointer}/${key}`, message: '未声明的字段（additionalProperties: false）' })
      }
    }
  }

  if (Array.isArray(data) && schema.items) {
    if (typeof schema.minItems === 'number' && data.length < schema.minItems) {
      errors.push({ instancePath: pointer || '/', message: `minItems 期望 >= ${schema.minItems}，实际 ${data.length}` })
    }
    data.forEach((item, i) => miniValidate(schema.items, item, `${pointer}/${i}`, errors))
  }

  if (schema.enum && !schema.enum.some(v => v === data)) {
    errors.push({ instancePath: pointer || '/', message: `enum 只允许 ${JSON.stringify(schema.enum)}，实际 ${JSON.stringify(data)}` })
  }

  return { ok: errors.length === 0, errors }
}

const validator = (args.includes('--mini') ? null : loadAjv()) ||
  { name: '内置精简校验器（--mini，零依赖）', validate: miniValidate }

// ---------- fixture 构造（复现 apis/searchDrinks.js） ----------

// 与 apis/searchDrinks.js:11 toSearchDrinkItem 保持一致
function toSearchDrinkItem(d) {
  const tags = Array.isArray(d.tags) ? d.tags.filter(Boolean) : []
  if (!tags.length && d.categoryName) tags.push(d.categoryName)
  return {
    drinkId: d.id,
    name: d.name,
    price: d.price,
    categoryName: d.categoryName,
    spec: d.spec || d.categoryName || '',
    description: d.description || '',
    imageUrl: d.imageUrl || '',
    tags
  }
}

// 与 apis/searchDrinks.js:26 searchDrinks 主干保持一致
function buildStructuredContent(keyword) {
  const { buildCatalog } = require(path.join(ROOT, 'skills/drink-skill/data/seed.js'))
  const catalog = buildCatalog()
  const hasKw = !!(keyword && typeof keyword === 'string' && keyword.trim())
  const matched = hasKw
    ? (() => {
        const kw = keyword.trim().toLowerCase()
        return catalog.filter(d =>
          d.name.toLowerCase().includes(kw) ||
          d.categoryName.toLowerCase().includes(kw) ||
          (d.description || '').toLowerCase().includes(kw)
        )
      })()
    : catalog
  const picked = matched
  const items = picked.map(toSearchDrinkItem)
  return { items, total: matched.length, hasMore: matched.length > picked.length, keyword: hasKw ? keyword : null }
}

function loadFixtures() {
  if (fs.existsSync(FIXTURE_DIR)) {
    const files = fs.readdirSync(FIXTURE_DIR).filter(f => f.endsWith('.json'))
    if (files.length) {
      return files.map(f => {
        const raw = JSON.parse(fs.readFileSync(path.join(FIXTURE_DIR, f), 'utf8'))
        const sc = raw && typeof raw === 'object' && 'structuredContent' in raw ? raw.structuredContent : raw
        return { name: `真实返回 ${f}`, sc }
      })
    }
  }
  const withFloatPrice = (sc) => ({
    ...sc,
    items: sc.items.map((it, i) => (i === 0 ? { ...it, price: Number(it.price) + 0.5 } : it))
  })
  return [
    { name: 'A 有关键词 keyword=拿铁', sc: buildStructuredContent('拿铁') },
    { name: 'B 无关键词（浏览全部，keyword=null）', sc: buildStructuredContent('') },
    { name: 'C 错误分支 isError（无 structuredContent）', sc: undefined },
    // 构造场景：seed 里 price 全是整数，只有小数才能验证 integer 约束是否真的生效
    { name: 'D 小数价格（构造）', sc: withFloatPrice(buildStructuredContent('拿铁')) }
  ]
}

/** 返回值里有、但 schema 没声明的字段（漏定义的直接证据） */
function uncoveredFields(schema, data) {
  if (!schema || typeof schema !== 'object' || !data || typeof data !== 'object') return []
  const declared = Object.keys(schema.properties || {})
  const missing = Object.keys(data).filter(k => !declared.includes(k))
  const elemSchema = schema.properties && schema.properties.items && schema.properties.items.items
  const elem = Array.isArray(data.items) && data.items[0]
  if (elemSchema && elem && typeof elem === 'object' && elemSchema.properties) {
    const declaredElem = Object.keys(elemSchema.properties)
    Object.keys(elem).forEach(k => {
      if (!declaredElem.includes(k)) missing.push(`items[].${k}`)
    })
  }
  return missing
}

// ---------- 执行 ----------

const all = args.includes('--all')
const only = args.find(a => !a.startsWith('--'))

const fixtures = loadFixtures()
// 默认只跑 searchDrinks 系列：拿 A 接口的返回去校验 B 接口的 schema 全是假阳性
// （字段都是 optional，任何数据都能通过），没有意义。
const targets = mcp.apis.filter(a => {
  if (!a.outputSchema) return false
  if (only) return a.name === only || a.name === `searchDrinks${only}`
  return all || a.name.startsWith('searchDrinks')
})

console.log(`校验器：${validator.name}`)
console.log(`mcp.json：${path.relative(ROOT, MCP_PATH)}（${mcp.apis.length} 个 api，本次校验 ${targets.length} 个）`)
console.log(`场景：${fixtures.map(f => f.name).join(' | ')}\n`)

for (const api of targets) {
  const lines = []
  for (const fx of fixtures) {
    if (fx.sc === undefined) {
      lines.push(`  ${fx.name} -> 跳过（无 structuredContent，运行时是否校验需真机确认）`)
      continue
    }
    const { ok, errors } = validator.validate(api.outputSchema, fx.sc)
    if (ok) {
      lines.push(`  ${fx.name} -> PASS`)
    } else {
      const detail = errors.slice(0, 4).map(e => `${e.instancePath || '/'} ${e.message}`).join('；')
      const more = errors.length > 4 ? ` …共 ${errors.length} 条` : ''
      lines.push(`  ${fx.name} -> FAIL：${detail}${more}`)
    }
  }
  const missing = uncoveredFields(api.outputSchema, fixtures.find(f => f.sc)?.sc)
  console.log(`${api.name}`)
  if (missing.length) console.log(`  [漏定义] schema 未声明的返回字段：${missing.join(', ')}`)
  console.log(lines.join('\n'))
  console.log('')
}
