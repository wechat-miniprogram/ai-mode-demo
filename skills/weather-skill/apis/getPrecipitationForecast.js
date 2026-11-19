const { hourlyPrecipitation, dailyPrecipitation, locationName } = require('./mock-data.js')

async function getPrecipitationForecast({ city, interval = 'hour' } = {}) {
  if (interval !== 'hour' && interval !== 'day') {
    return { isError: true, content: [{ type: 'text', text: '请选择逐小时 hour 或逐日 day 的降水趋势。' }] }
  }
  const location = locationName(city)
  const forecasts = interval === 'day' ? dailyPrecipitation : hourlyPrecipitation
  return {
    isError: false,
    content: [{ type: 'text', text: `以下是${location}的模拟${interval === 'day' ? '逐日' : '逐时'}降水概率，仅用于演示；趋势见天气卡片，并非真实预报。` }],
    structuredContent: {
      precipitationForecasts: forecasts.map(item => ({ ...item })),
      locationName: location
    }
  }
}

module.exports = getPrecipitationForecast
