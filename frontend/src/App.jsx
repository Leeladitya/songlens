import React, { useState } from 'react'
import Uploader from './components/Uploader'
import SongHeader from './components/SongHeader'
import KeyboardView from './components/KeyboardView'
import GuitarView from './components/GuitarView'
import ProducerView from './components/ProducerView'
import JsonExport from './components/JsonExport'
import LoadingState from './components/LoadingState'

const API_BASE = '/api'

const TABS = [
  { id: 'keyboard', label: 'Keyboard', icon: '🎹' },
  { id: 'guitar', label: 'Guitar', icon: '🎸' },
  { id: 'producer', label: 'Producer Deep Dive', icon: '🎛️' },
  { id: 'json', label: 'JSON Export', icon: '{ }' },
]

export default function App() {
  const [songData, setSongData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('keyboard')

  const handleAnalyze = async (title, artist) => {
    setLoading(true)
    setError(null)
    setSongData(null)

    try {
      const res = await fetch(`${API_BASE}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, artist }),
      })

      const json = await res.json()

      if (json.success && json.data) {
        setSongData(json.data)
        setActiveTab('keyboard')
      } else {
        setError(json.error || json.detail || 'Something went wrong. Please try again.')
      }
    } catch (err) {
      setError('Could not connect to the SongLens server. Make sure the backend is running on port 8000.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setSongData(null)
    setError(null)
    setLoading(false)
  }

  return (
    <div className="noise-bg min-h-screen relative">
      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-lens-border/30 bg-lens-bg/80 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
            <button onClick={handleReset} className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-lens-accent to-amber-600 flex items-center justify-center text-black font-bold text-lg shadow-lg shadow-amber-500/20 group-hover:shadow-amber-500/40 transition-shadow">
                ♪
              </div>
              <div>
                <h1 className="font-display text-xl text-lens-text tracking-tight leading-none">SongLens</h1>
                <p className="text-[10px] text-lens-muted tracking-widest uppercase">See Inside Any Song</p>
              </div>
            </button>
            {songData && (
              <button
                onClick={handleReset}
                className="text-sm text-lens-muted hover:text-lens-accent transition-colors flex items-center gap-1.5"
              >
                <span>←</span> New Song
              </button>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          {!songData && !loading && (
            <div className="animate-fade-in">
              {/* Hero */}
              <div className="text-center mb-12 mt-8">
                <h2 className="font-display text-4xl sm:text-5xl text-lens-text mb-4 leading-tight">
                  Upload any song.<br />
                  <span className="text-lens-accent">Start playing today.</span>
                </h2>
                <p className="text-lens-muted text-lg max-w-xl mx-auto leading-relaxed">
                  Get beginner-friendly keyboard and guitar guides, a producer breakdown,
                  and full musical analysis — no music theory required.
                </p>
              </div>

              <Uploader onAnalyze={handleAnalyze} error={error} />

              {/* Sample songs */}
              <div className="mt-12 text-center">
                <p className="text-xs text-lens-muted uppercase tracking-widest mb-4">Try a demo</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {[
                    ['Shape of You', 'Ed Sheeran'],
                    ['Blinding Lights', 'The Weeknd'],
                    ['Someone Like You', 'Adele'],
                    ['Hotel California', 'Eagles'],
                    ['Bohemian Rhapsody', 'Queen'],
                  ].map(([title, artist]) => (
                    <button
                      key={title}
                      onClick={() => handleAnalyze(title, artist)}
                      className="px-4 py-2 rounded-full glass-card text-sm text-lens-muted hover:text-lens-accent hover:border-lens-accent/30 transition-all duration-200"
                    >
                      {title} — <span className="text-lens-text/60">{artist}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {loading && <LoadingState />}

          {songData && !loading && (
            <div className="animate-fade-in">
              <SongHeader song={songData.song} profile={songData.musical_profile} chords={songData.chords} />

              {/* Tabs */}
              <div className="mt-8 border-b border-lens-border/50 mb-6 overflow-x-auto">
                <nav className="flex gap-1 min-w-max">
                  {TABS.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-4 py-3 text-sm font-medium transition-all duration-200 border-b-2 whitespace-nowrap ${
                        activeTab === tab.id
                          ? 'text-lens-accent border-lens-accent'
                          : 'text-lens-muted border-transparent hover:text-lens-text hover:border-lens-border'
                      }`}
                    >
                      <span className="mr-1.5">{tab.icon}</span>
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>

              {/* Tab Content */}
              <div className="animate-slide-up">
                {activeTab === 'keyboard' && <KeyboardView guide={songData.keyboard_guide} songKey={songData.musical_profile.key} />}
                {activeTab === 'guitar' && <GuitarView guide={songData.guitar_guide} />}
                {activeTab === 'producer' && <ProducerView analysis={songData.producer_analysis} song={songData.song} />}
                {activeTab === 'json' && <JsonExport data={songData} />}
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-lens-border/20 mt-16 py-8 text-center">
          <p className="text-xs text-lens-muted">
            SongLens — Open Source (MIT) — Built with curiosity, for everyone who ever wanted to play their favorite song
          </p>
        </footer>
      </div>
    </div>
  )
}
