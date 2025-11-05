import React, { useState } from 'react'
import axios from 'axios'

export default function WeatherModule() {
  const [city, setCity] = useState('Hyderabad')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [data, setData] = useState(null)

  async function fetchWeather() {
    if (!city.trim()) {
      setError('Please enter a city name')
      return
    }
    
    setError(''); setData(null); setLoading(true)
    try {
      console.log('Fetching weather for:', city.trim());
      const res = await axios.get(`/api/weather?city=${encodeURIComponent(city.trim())}`)
      console.log('Weather response:', res.data);
      
      if (typeof res.data !== 'object' || res.data === null) {
        throw new Error('Unexpected response from server. Is the API proxy configured?')
      }
      if (res.data.ok !== true) {
        throw new Error(res.data.error || 'Failed to fetch weather data')
      }
      setData(res.data.data)
      console.log('Weather data set:', res.data.data);
    } catch (e) {
      console.error('Weather fetch error:', e);
      if (e.response) {
        setError(e.response.data?.error || `Weather API error (${e.response.status})`)
      } else if (e.request) {
        setError('Network error - please check your connection')
      } else {
        setError(e.message || 'An unknown error occurred')
      }
    }
    setLoading(false)
  }

  return (
    <div>
      <div className="control-row">
        <input 
          value={city} 
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && fetchWeather()}
          placeholder="Enter city name"
        />
        <button onClick={fetchWeather}>Get Weather</button>
      </div>

      <div className="status">
        {loading && <div className="loading">Fetching weather data for {city}...</div>}
        {error && <div className="error">{error}</div>}
        {data && (
          <div className="weather-card">
            <h2 className="card-title">Current Weather in {data.city}</h2>
            <div className="temperature">{data.temp_c}°C</div>
            <div className="condition">{data.condition}</div>
            <div className="humidity">Humidity: {data.humidity}%</div>
          </div>
        )}
      </div>
    </div>
  )
}
