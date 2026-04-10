import { useState, useEffect, useMemo } from 'react'
import './App.css'
import { journalData, DayData } from './data/journalData'
import { useLocalStorage } from './hooks/useLocalStorage'

function App() {
  const [currentIndex, setCurrentIndex] = useLocalStorage<number>('reclaim_last_index', -1)
  const [responses, setResponses] = useState<{ [key: string]: string }>({})
  const [isSaving, setIsSaving] = useState(false)

  // Load all responses from localStorage on mount
  useEffect(() => {
    const loadedResponses: { [key: string]: string } = {}
    journalData.forEach(day => {
      day.p.forEach((_, pIdx) => {
        const key = `reclaim_d${day.d}_p${pIdx}`
        const val = localStorage.getItem(key)
        if (val) loadedResponses[key] = val
      })
    })
    setResponses(loadedResponses)
  }, [])

  const isDayCompleted = (day: DayData) => {
    return day.p.every((_, i) => {
      const val = responses[`reclaim_d${day.d}_p${i}`]
      return val && val.trim().length > 0
    })
  }

  const progress = useMemo(() => {
    const completedCount = journalData.filter(isDayCompleted).length
    return Math.round((completedCount / journalData.length) * 100)
  }, [responses])

  const handleSave = (dayNum: number, pIdx: number, val: string) => {
    const key = `reclaim_d${dayNum}_p${pIdx}`
    localStorage.setItem(key, val)
    setResponses(prev => ({ ...prev, [key]: val }))
    setIsSaving(true)
    setTimeout(() => setIsSaving(false), 800)
  }

  const showSection = (index: number) => {
    setCurrentIndex(index)
    window.scrollTo(0, 0)
  }

  const resumeJournal = () => {
    const firstIncomplete = journalData.findIndex(d => !isDayCompleted(d))
    showSection(firstIncomplete === -1 ? 0 : firstIncomplete)
  }

  const currentDay = currentIndex >= 0 ? journalData[currentIndex] : null

  return (
    <div className="app-container">
      <header>
        <h1>Reclaim</h1>
        <p style={{ fontSize: '0.9rem', color: '#888' }}>60-Day Healing Journal</p>
      </header>

      <div className="top-nav">
        <button className="btn btn-secondary" onClick={() => showSection(-1)} style={{ padding: '8px 15px', flex: 'none' }}>🏠 Home</button>
        <div className="nav-controls">
          <select 
            id="day-select" 
            value={currentIndex} 
            onChange={(e) => showSection(parseInt(e.target.value))}
          >
            <option value={-1}>🏠 Home</option>
            {journalData.map((day, i) => (
              <option key={day.d} value={i}>
                {isDayCompleted(day) ? '✅ ' : '• '}
                {day.d > 120 ? day.t : `Day ${day.d}: ${day.t}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="progress-container">
        <div className="progress-stats">
          <span>Progress</span>
          <span>{progress}% Completed</span>
        </div>
        <div className="progress-bar-bg">
          <div className="progress-fill" style={{ width: `${progress}%` }}></div>
        </div>
      </div>

      <main>
        {currentIndex === -1 ? (
          <section className="card">
            <h2 style={{ color: 'var(--accent-color)', marginTop: 0, fontSize: '1.5rem' }}>Welcome</h2>
            <div className="intro-text">
              <p>I created this journal for any adult child who's been impacted by the pain and trauma of the mother wound.</p>
              <p>Every response you type is 100% private and stays on your phone.</p>
            </div>

            <h3 style={{ marginTop: '30px', fontSize: '1.1rem', color: '#666' }}>Daily Reminders</h3>
            <ul className="reminder-list">
              <li>You don't owe your mom a relationship, love, or gratitude.</li>
              <li>Forgiving your mom is a personal choice.</li>
              <li>You're the expert on your experiences. Period.</li>
              <li>Your feelings are valid. No one tells you how to feel.</li>
            </ul>

            <div style={{ marginTop: '30px', textAlign: 'center' }}>
              <button className="btn btn-primary" onClick={resumeJournal}>Resume Journaling</button>
            </div>
          </section>
        ) : currentDay && (
          <section>
            <div className="card">
              <h2 style={{ color: 'var(--accent-color)', marginTop: 0, fontSize: '1.4rem' }}>
                {currentDay.d > 120 ? currentDay.t : `Day ${currentDay.d}: ${currentDay.t}`}
              </h2>
              <div className="quote-box">
                "{currentDay.q}"
                <br /><br />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#aaa' }}>— {currentDay.a}</span>
              </div>
              
              {currentDay.p.map((prompt, pIdx) => (
                <div key={pIdx} className="prompt-container">
                  <label className="prompt-label">{prompt}</label>
                  <textarea 
                    value={responses[`reclaim_d${currentDay.d}_p${pIdx}`] || ''}
                    onChange={(e) => handleSave(currentDay.d, pIdx, e.target.value)}
                    placeholder="Reflect here..."
                  />
                </div>
              ))}
            </div>

            <div className="nav-buttons">
              <button 
                className="btn btn-secondary" 
                disabled={currentIndex === 0}
                onClick={() => showSection(currentIndex - 1)}
              >
                ← Back
              </button>
              <button 
                className="btn btn-primary" 
                disabled={currentIndex === journalData.length - 1}
                onClick={() => showSection(currentIndex + 1)}
              >
                Next Day →
              </button>
            </div>
            
            <div className="save-indicator">
              {isSaving ? 'Saving...' : 'Saved automatically'}
            </div>

            <div className="reminders-footer">
              <h3 style={{ color: '#bbb', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '15px', textAlign: 'center' }}>Reminders</h3>
              <ul className="reminder-list" style={{ background: 'transparent', border: '1px solid #fdf6f0' }}>
                <li>You don't owe your mom a relationship or gratitude.</li>
                <li>Forgiving your mom is your choice alone.</li>
                <li>You are the expert on your own experience.</li>
                <li>Your feelings are valid. Period.</li>
              </ul>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
