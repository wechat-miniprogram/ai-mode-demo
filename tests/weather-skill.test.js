const test = require('node:test')
const assert = require('node:assert/strict')

const definitions = require('../skills/weather-skill/mcp.json').apis
const app = require('../app.json')

function checkSchema(schema, value, path = 'structuredContent') {
  const type = Array.isArray(value) ? 'array' : Number.isInteger(value) && schema.type === 'integer' ? 'integer' : typeof value
  assert.equal(type, schema.type, path)
  if (schema.enum) assert.ok(schema.enum.includes(value), path)
  if (typeof value === 'number') {
    if (schema.minimum !== undefined) assert.ok(value >= schema.minimum, path)
    if (schema.maximum !== undefined) assert.ok(value <= schema.maximum, path)
  }
  if (type === 'object') {
    for (const key of schema.required || []) assert.ok(Object.hasOwn(value, key), `${path}.${key} missing`)
    for (const [key, field] of Object.entries(value)) {
      assert.ok(schema.properties[key], `${path}.${key} undeclared`)
      checkSchema(schema.properties[key], field, `${path}.${key}`)
    }
  }
  if (type === 'array') {
    if (schema.minItems !== undefined) assert.ok(value.length >= schema.minItems, path)
    if (schema.maxItems !== undefined) assert.ok(value.length <= schema.maxItems, path)
    value.forEach((item, index) => checkSchema(schema.items, item, `${path}[${index}]`))
  }
}

test('weather skill registers three declared APIs and returns simulated card-compatible outputs', async () => {
  assert.ok(app.agent.skills.some(skill => skill.path === 'skills/weather-skill'))
  const registered = {}
  global.wx = { modelContext: { createSkill(path) {
    assert.equal(path, 'skills/weather-skill')
    return { registerAPI(name, implementation) { registered[name] = implementation } }
  } } }
  require('../skills/weather-skill/index.js')
  assert.deepEqual(Object.keys(registered), definitions.map(api => api.name))

  for (const definition of definitions) {
    const result = await registered[definition.name]({ city: '测试城市' })
    assert.equal(result.isError, false)
    assert.match(result.content[0].text, /模拟/)
    assert.equal(result.structuredContent.locationName, '测试城市')
    assert.equal(result.handoff, undefined)
    checkSchema(definition.outputSchema, result.structuredContent)
    if (definition.name === 'getCurrentWeather') assert.equal(result.structuredContent.hourlyForecasts.length, 10)
    if (definition.name === 'getPrecipitationForecast') assert.equal(result.structuredContent.precipitationForecasts.length, 10)
  }

  const precipitation = registered.getPrecipitationForecast
  const hourly = await precipitation()
  const daily = await precipitation({ interval: 'day' })
  assert.equal(hourly.structuredContent.locationName, '演示城市')
  assert.notDeepEqual(daily.structuredContent.precipitationForecasts, hourly.structuredContent.precipitationForecasts)
  assert.equal(daily.structuredContent.precipitationForecasts.length, 10)
  checkSchema(definitions[2].outputSchema, daily.structuredContent)
  assert.equal((await precipitation({ interval: 'unknown' })).isError, true)
})
