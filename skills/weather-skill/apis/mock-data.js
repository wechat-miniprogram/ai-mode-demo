// Fixed demo observations: none of these values come from a weather service or device location.
const hourlyForecasts = [
  { label: '现在', temperatureC: 24, conditionCode: 'sun', precipitationProbability: 5 },
  { label: '14时', temperatureC: 26, conditionCode: 'sun', precipitationProbability: 8 },
  { label: '15时', temperatureC: 27, conditionCode: 'cloudy', precipitationProbability: 15 },
  { label: '16时', temperatureC: 25, conditionCode: 'cloudy', precipitationProbability: 20 },
  { label: '17时', temperatureC: 23, conditionCode: 'rain_small', precipitationProbability: 45 },
  { label: '18时', temperatureC: 22, conditionCode: 'rain_small', precipitationProbability: 55 },
  { label: '19时', temperatureC: 21, conditionCode: 'rain', precipitationProbability: 70 },
  { label: '20时', temperatureC: 20, conditionCode: 'rain', precipitationProbability: 65 },
  { label: '21时', temperatureC: 19, conditionCode: 'cloudy', precipitationProbability: 35 },
  { label: '22时', temperatureC: 19, conditionCode: 'cloudy', precipitationProbability: 20 }
]

const dailyForecasts = [
  { label: '今天', conditionCode: 'sun', minTemperatureC: 18, maxTemperatureC: 27, precipitationProbability: 10 },
  { label: '明天', conditionCode: 'cloudy', minTemperatureC: 19, maxTemperatureC: 26, precipitationProbability: 20 },
  { label: '后天', conditionCode: 'rain_small', minTemperatureC: 17, maxTemperatureC: 23, precipitationProbability: 65 },
  { label: '第四天', conditionCode: 'rain', minTemperatureC: 16, maxTemperatureC: 21, precipitationProbability: 80 },
  { label: '第五天', conditionCode: 'cloudy', minTemperatureC: 17, maxTemperatureC: 25, precipitationProbability: 25 }
]

const hourlyPrecipitation = [
  { label: '现在', precipitationProbability: 5 },
  { label: '14时', precipitationProbability: 8 },
  { label: '15时', precipitationProbability: 15 },
  { label: '16时', precipitationProbability: 20 },
  { label: '17时', precipitationProbability: 45 },
  { label: '18时', precipitationProbability: 55 },
  { label: '19时', precipitationProbability: 70 },
  { label: '20时', precipitationProbability: 65 },
  { label: '21时', precipitationProbability: 35 },
  { label: '22时', precipitationProbability: 20 }
]

const dailyPrecipitation = [
  ...dailyForecasts.map(({ label, precipitationProbability }) => ({ label, precipitationProbability })),
  { label: '第六天', precipitationProbability: 15 },
  { label: '第七天', precipitationProbability: 35 },
  { label: '第八天', precipitationProbability: 60 },
  { label: '第九天', precipitationProbability: 40 },
  { label: '第十天', precipitationProbability: 10 }
]

function locationName(city) {
  return typeof city === 'string' && city.trim() ? city.trim() : '演示城市'
}

module.exports = { hourlyForecasts, dailyForecasts, hourlyPrecipitation, dailyPrecipitation, locationName }
