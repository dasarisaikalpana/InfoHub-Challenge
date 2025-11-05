import React, { useState } from 'react'
import WeatherModule from './components/WeatherModule'
import CurrencyConverter from './components/CurrencyConverter'
import QuoteGenerator from './components/QuoteGenerator'

export default function App() {
  const [active, setActive] = useState('Weather')
  const tabs = ['Weather','Currency','Quote']

  return (
    <div className="app-root">
      <header>
        <h1>InfoHub</h1>
        <p className="muted">Weather • INR→USD/EUR • Motivational quotes</p>
      </header>

      <nav className="tabs">
        {tabs.map(t => (
          <button key={t} className={t===active? 'tab active':'tab'} onClick={() => setActive(t)}>{t}</button>
        ))}
      </nav>

      <main>
        {active === 'Weather' && <WeatherModule />}
        {active === 'Currency' && <CurrencyConverter />}
        {active === 'Quote' && <QuoteGenerator />}
      </main>

      <footer className="muted">Built with React + Express • ByteXL Assignment</footer>
    </div>
  )
}
