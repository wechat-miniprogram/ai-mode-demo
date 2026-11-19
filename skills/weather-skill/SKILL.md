# 天气卡片演示（模拟数据）

仅供服务卡片匹配和小程序 Agent 演示，不调用天气服务，也不读取设备定位。即使指定城市，温度、天气和降水概率仍为固定模拟值；必须向用户说明不是真实天气或预报，不能用于出行决策。

- `getCurrentWeather`：当前概况和 10 个逐时预报点，对应逐小时天气卡；`city` 可选。
- `getDailyWeatherForecast`：近期逐日天气，对应逐日天气卡；`city` 可选。
- `getPrecipitationForecast`：逐时或逐日 10 个降水概率点，对应降水趋势卡；`interval` 为 `hour`（默认）或 `day`。

显示用的 `label` 由接口直接返回，卡片无需推算时间或日期。此 skill 不包含可点击的详情页或 handoff，避免将模拟数据伪装成真实天气服务。
