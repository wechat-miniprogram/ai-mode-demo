/**
 * 切换 searchDrinks 的 outputSchema，逐个用例验证（切换后需在开发者工具重新编译）
 *
 * 用法：
 *   node tools/schema-check/switch.js list      列出全部用例及当前生效项
 *   node tools/schema-check/switch.js V6        切到用例 V6
 *   node tools/schema-check/switch.js reset     还原为原始 schema
 *   node tools/schema-check/switch.js current   只看当前生效的是哪个
 *   node tools/schema-check/switch.js V6 --no-check   切换但不跑本地预期校验
 *
 * 用例定义见 variants.json；切换只改 mcp.json 中 searchDrinks 的 outputSchema，
 * 不动其余接口。baseline 存在 variants.json 中，reset 时原样写回。
 */
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')

const ROOT = path.resolve(__dirname, '../..')
const MCP_PATH = path.join(ROOT, 'skills/drink-skill/mcp.json')
const VARIANTS_PATH = path.join(__dirname, 'variants.json')
const STATE_PATH = path.join(__dirname, '.current')

const API_NAME = 'searchDrinks'

const readMcp = () => JSON.parse(fs.readFileSync(MCP_PATH, 'utf8'))
const writeMcp = (mcp) => fs.writeFileSync(MCP_PATH, JSON.stringify(mcp, null, 2) + '\n')
const readVariants = () => JSON.parse(fs.readFileSync(VARIANTS_PATH, 'utf8'))
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

function findVariant(variants, id) {
  return variants.variants.find(v => v.id.toLowerCase() === String(id).toLowerCase())
}

/** 通过比对 schema 内容判断当前生效项，比状态文件可靠 */
function detectCurrent(mcp, variants) {
  const api = mcp.apis.find(a => a.name === API_NAME)
  if (!api) return { id: null, label: `mcp.json 中找不到 ${API_NAME}` }
  if (same(api.outputSchema, variants.baseline)) return { id: 'reset', label: '原始 schema（baseline）' }
  const hit = variants.variants.find(v => same(v.outputSchema, api.outputSchema))
  return hit ? { id: hit.id, label: `${hit.id} · ${hit.desc}` } : { id: 'unknown', label: '未知（被手工改过，与 baseline 和所有用例都不一致）' }
}

function apply(id) {
  const variants = readVariants()
  const mcp = readMcp()
  const api = mcp.apis.find(a => a.name === API_NAME)
  if (!api) throw new Error(`mcp.json 中找不到 ${API_NAME}`)

  const target = id === 'reset'
    ? { id: 'reset', desc: '原始 schema（baseline）', how: '任意调用', outputSchema: variants.baseline }
    : findVariant(variants, id)
  if (!target) throw new Error(`用例 ${id} 不存在，可用：${variants.variants.map(v => v.id).join(', ')} / reset`)

  api.outputSchema = target.outputSchema
  writeMcp(mcp)
  fs.writeFileSync(STATE_PATH, target.id)

  console.log(`已切换 ${API_NAME}.outputSchema -> ${target.id}`)
  console.log(`问题：${target.desc}`)
  console.log(`触发方式：${target.how}`)

  if (process.argv.includes('--no-check')) return
  console.log('\n本地预期（标准 JSON Schema 语义，仅供参考，运行时是否如此需真机确认）：')
  try {
    const out = execFileSync('node', [path.join(__dirname, 'check.js'), API_NAME], { cwd: ROOT, encoding: 'utf8' })
    console.log(out.trim().split('\n').filter(l => l.includes('->')).join('\n'))
  } catch (e) {
    console.log('（本地校验脚本执行失败：' + e.message + '）')
  }
  console.log('\n下一步：在开发者工具重新编译，然后按上面的触发方式对话验证。')
}

function list() {
  const variants = readVariants()
  const cur = detectCurrent(readMcp(), variants)
  console.log(`当前生效：${cur.label}\n`)
  console.log('可用用例：')
  console.log(`  ${cur.id === 'reset' ? '*' : ' '} reset    原始 schema（baseline）`)
  for (const v of variants.variants) {
    console.log(`  ${cur.id === v.id ? '*' : ' '} ${v.id.padEnd(8)} ${v.desc}  【触发：${v.how}】`)
  }
  console.log('\n用法：node tools/schema-check/switch.js V6')
}

const cmd = (process.argv[2] || '').toLowerCase()
if (!cmd || cmd === 'list') list()
else if (cmd === 'current') console.log(`当前生效：${detectCurrent(readMcp(), readVariants()).label}`)
else if (cmd === 'reset' || /^v\d+$/.test(cmd)) apply(cmd)
else {
  console.log(`无法识别的用例：${cmd}`)
  list()
}
