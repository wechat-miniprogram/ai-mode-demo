const { hourlyForecasts, locationName } = require('./mock-data.js')

async function getCurrentWeather({ city } = {}) {
  const location = locationName(city)
  return {
    isError: false,
    content: [{ type: 'text', text: `以下是${location}的模拟天气，仅用于演示：当前晴，24℃；逐时变化见天气卡片，并非实时观测。` }],
    structuredContent: {
      temperatureC: 24,
      conditionCode: 'sun',
      minTemperatureC: 18,
      maxTemperatureC: 27,
      hourlyForecasts: hourlyForecasts.map(item => ({ ...item })),
      locationName: location
    }
  }
}

module.exports = getCurrentWeather
