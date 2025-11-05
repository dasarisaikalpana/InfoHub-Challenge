import React, { useState } from 'react'
import axios from 'axios'

export default function QuoteGenerator(){
  const [quote, setQuote] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function getQuote(){
    setQuote(null); setError(''); setLoading(true)
    try{
      const res = await axios.get('/api/quote')
      if (typeof res.data !== 'object' || res.data === null) {
        throw new Error('Unexpected response from server. Is the API proxy configured?')
      }
      if (res.data.ok !== true) {
        throw new Error(res.data.error || 'Failed to fetch quote')
      }
      setQuote(res.data.data.quote)
    }catch(e){
      if (e.response) {
        setError(e.response.data?.error || `Quote API error (${e.response.status})`)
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
      <button onClick={getQuote}>Generate New Quote</button>
      <div className="status">
        {loading && <div className="loading">Finding inspirational quote...</div>}
        {error && <div className="error">{error}</div>}
        {quote && (
          <div className="quote-card">
            <h2 className="card-title">Inspirational Quote</h2>
            <blockquote className="quote-text">{quote}</blockquote>
          </div>
        )}
      </div>
    </div>
  )
}
