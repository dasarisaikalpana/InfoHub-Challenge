import React, { useState } from 'react'
import axios from 'axios'

export default function CurrencyConverter() {
  const [amount, setAmount] = useState(1000)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  async function convert() {
    setError(''); setResult(null); setLoading(true)
    try {
      console.log('Converting amount:', amount);
      const res = await axios.get(`/api/currency?amount=${encodeURIComponent(amount)}`)
      console.log('Currency response:', res.data);
      
      if (typeof res.data !== 'object' || res.data === null) {
        throw new Error('Unexpected response from server. Is the API proxy configured?')
      }
      if (res.data.ok !== true) {
        throw new Error(res.data.error || 'Conversion failed')
      }
      
      // Validate that we have valid conversion data
      const data = res.data.data;
      if (!data || !data.result || !data.result.USD || !data.result.EUR) {
        throw new Error('Invalid currency data received');
      }
      
      // Check if USD or EUR have errors instead of converted values
      if (data.result.USD.error || data.result.EUR.error) {
        throw new Error('Currency conversion service unavailable');
      }
      
      // Check if converted values exist
      if (typeof data.result.USD.converted !== 'number' || typeof data.result.EUR.converted !== 'number') {
        throw new Error('Invalid conversion values received');
      }
      
      setResult(data);
      console.log('Currency data set:', data);
    } catch (e) {
      console.error('Currency conversion error:', e);
      if (e.response) {
        setError(e.response.data?.error || `Currency API error (${e.response.status})`)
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
          type="number" 
          value={amount} 
          onChange={(e)=>setAmount(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && convert()}
          placeholder="Enter amount"
        />
        <button onClick={convert}>Convert INR → USD/EUR</button>
      </div>

      <div className="status">
        {loading && <div className="loading">Converting currency...</div>}
        {error && <div className="error">{error}</div>}
        {result && (
          <div className="currency-card">
            <h2 className="card-title">Currency Conversion</h2>
            <div>Base: {result.base} • Amount: {result.amount}</div>
            <div className="currency-result">
              <div className="currency-item">
                <span>US Dollar (USD)</span>
                <div>
                  <div className="currency-value">{result.result.USD.converted.toFixed(2)}</div>
                  <div className="currency-rate">Rate: {result.result.USD.rate?.toFixed(6) ?? '—'}</div>
                </div>
              </div>
              <div className="currency-item">
                <span>Euro (EUR)</span>
                <div>
                  <div className="currency-value">{result.result.EUR.converted.toFixed(2)}</div>
                  <div className="currency-rate">Rate: {result.result.EUR.rate?.toFixed(6) ?? '—'}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
