const { dailyForecasts, locationName } = require('./mock-data.js')

async function getDailyWeatherForecast({ city } = {}) {
  const location = locationName(city)
  return {
    isError: false,
    content: [{ type: 'text', text: `以下是${location}的模拟近期天气，仅用于演示；逐日预报见天气卡片，并非真实预报。` }],
    structuredContent: {
      dailyForecasts: dailyForecasts.map(item => ({ ...item })),
      locationName: location
    }
  }
}

module.exports = getDailyWeatherForecast
