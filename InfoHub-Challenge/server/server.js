import express from 'express';
import cors from 'cors';
import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const OPENWEATHER_KEY = process.env.OPENWEATHER_KEY || null;

const ok = (data) => ({ ok: true, data });
const err = (message) => ({ ok: false, error: message });

const QUOTES = [
  "Small steps every day. — Anonymous",
  "Strive not to be a success, but rather to be of value. — Albert Einstein",
  "Progress, not perfection. — Unknown",
  "Action conquers fear. — Peter Drucker",
  "Do what you can, with what you have, where you are. — Theodore Roosevelt"
];

app.get('/api/quote', (req, res) => {
  const q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  return res.json(ok({ quote: q }));
});

app.get('/api/weather', async (req, res) => {
  try {
    const city = (req.query.city || '').trim();
    if (!city) return res.status(400).json(err("Missing 'city' query parameter."));
    
    // Validate city name (basic validation)
    if (city.length > 100) return res.status(400).json(err("City name too long."));
    if (!/^[a-zA-Z\s\-',.]+$/.test(city)) return res.status(400).json(err("Invalid city name format."));

    if (!OPENWEATHER_KEY || OPENWEATHER_KEY === 'YOUR_OPENWEATHER_API_KEY_HERE') {
      // Mock data when no API key is provided
      console.log(`Returning mock weather data for: ${city}`);
      return res.json(ok({ 
        city: city, 
        temp_c: Math.floor(Math.random() * 30) + 5, // Random temp between 5-35°C
        condition: 'clear sky (mock data)', 
        humidity: Math.floor(Math.random() * 50) + 30 // Random humidity 30-80%
      }));
    }
    
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${OPENWEATHER_KEY}&units=metric`;
    const response = await axios.get(url);
    const data = response.data;
    
    // Validate response data
    if (!data || !data.main || !data.weather) {
      return res.status(502).json(err('Invalid weather data received'));
    }
    
    const payload = {
      city: data.name,
      temp_c: Math.round(data.main?.temp * 10) / 10, // Round to 1 decimal place
      condition: data.weather?.[0]?.description || '',
      humidity: data.main?.humidity
    };
    console.log(`Returning real weather data for: ${data.name}`);
    return res.json(ok(payload));
  } catch (error) {
    console.error('Weather error:', error?.response?.data || error.message);
    
    // Handle different types of errors
    if (error.response) {
      // API responded with error status
      if (error.response.status === 404) {
        return res.status(404).json(err('City not found. Please check the spelling and try again.'));
      } else if (error.response.status === 401) {
        return res.status(401).json(err('Weather service unavailable. Please contact administrator.'));
      } else if (error.response.status === 429) {
        return res.status(429).json(err('Weather service rate limit exceeded. Please try again later.'));
      } else {
        return res.status(502).json(err(`Weather service error: ${error.response.status}`));
      }
    } else if (error.request) {
      // Network error
      return res.status(503).json(err('Network error - weather service unavailable. Please check your connection.'));
    } else {
      // Other error
      return res.status(500).json(err('Failed to fetch weather data. Please try again.'));
    }
  }
});

app.get('/api/currency', async (req, res) => {
  try {
    const amount = Number(req.query.amount);
    if (!req.query.amount) return res.status(400).json(err("Missing 'amount' query parameter."));
    if (isNaN(amount)) return res.status(400).json(err("Invalid 'amount' - must be a number."));
    if (amount <= 0) return res.status(400).json(err("Amount must be greater than zero."));
    if (amount > 1000000000) return res.status(400).json(err("Amount too large."));

    const base = 'INR';
    const targets = ['USD','EUR'];
    
    try {
      // Try using exchangerate-api.com instead
      const calls = targets.map(t => 
        axios.get(`https://api.exchangerate-api.com/v4/latest/${base}`, { timeout: 5000 })
      );
      const responses = await Promise.all(calls);
      const result = {};
      
      for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        const r = responses[i].data;
        if (r && r.rates && r.rates[t]) {
          const rate = r.rates[t];
          result[t] = { 
            converted: parseFloat((amount * rate).toFixed(4)), 
            rate: parseFloat(rate.toFixed(6)) 
          };
        } else {
          // Fallback to mock data if API fails
          const mockRates = { USD: 0.012, EUR: 0.011 };
          result[t] = { 
            converted: parseFloat((amount * mockRates[t]).toFixed(4)), 
            rate: mockRates[t] 
          };
        }
      }
      console.log(`Currency conversion for ${amount} ${base}:`, result);
      return res.json(ok({ amount, base, result }));
    } catch (apiError) {
      // If external API fails, use mock exchange rates
      console.log('Currency API failed, using mock rates');
      const mockRates = { 
        USD: 0.012,  // 1 INR = 0.012 USD (approximate)
        EUR: 0.011   // 1 INR = 0.011 EUR (approximate)
      };
      const result = {};
      for (const t of targets) {
        result[t] = { 
          converted: parseFloat((amount * mockRates[t]).toFixed(4)), 
          rate: mockRates[t] 
        };
      }
      return res.json(ok({ amount, base, result }));
    }
  } catch (error) {
    console.error('Currency error:', error?.response?.data || error.message);
    return res.status(500).json(err('Failed to process currency conversion.'));
  }
});

app.get('/api/health', (req, res) => res.json(ok({ status: 'ok' })));

app.listen(PORT, () => console.log(`InfoHub API listening at http://localhost:${PORT}`));
