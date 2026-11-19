const skill = wx.modelContext.createSkill('skills/weather-skill')

skill.registerAPI('getCurrentWeather', require('./apis/getCurrentWeather.js'))
skill.registerAPI('getDailyWeatherForecast', require('./apis/getDailyWeatherForecast.js'))
skill.registerAPI('getPrecipitationForecast', require('./apis/getPrecipitationForecast.js'))
