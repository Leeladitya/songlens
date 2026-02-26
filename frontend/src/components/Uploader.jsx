import React, { useState, useRef } from 'react'

export default function Uploader({ onAnalyze, error }) {
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [isDragOver, setIsDragOver] = useState(false)
  const fileRef = useRef(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (title.trim() && artist.trim()) {
      onAnalyze(title.trim(), artist.trim())
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragOver(false)
    // Audio upload — placeholder for when AudD is configured
  }

  return (
    <div className="max-w-lg mx-auto">
      {/* Drop zone placeholder */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true) }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        className={`glass-card p-8 mb-6 text-center transition-all duration-300 cursor-pointer ${
          isDragOver ? 'border-lens-accent/50 glow-accent scale-[1.02]' : 'hover:border-lens-border'
        }`}
        onClick={() => fileRef.current?.click()}
      >
        <input ref={fileRef} type="file" accept="audio/*" className="hidden" />
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-lens-accent/10 flex items-center justify-center text-2xl">
          🎵
        </div>
        <p className="text-lens-text font-medium mb-1">Drop an audio file here</p>
        <p className="text-sm text-lens-muted">MP3, WAV, M4A, OGG, FLAC — up to 50MB</p>
        <p className="text-xs text-lens-accent/60 mt-2">Requires AudD API key — use manual entry below for now</p>
      </div>

      {/* Divider */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 h-px bg-lens-border/50" />
        <span className="text-xs text-lens-muted uppercase tracking-widest">or enter manually</span>
        <div className="flex-1 h-px bg-lens-border/50" />
      </div>

      {/* Manual entry form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-lens-muted mb-1.5">
            Song Title
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Shape of You"
            className="w-full px-4 py-3 rounded-xl bg-lens-surface border border-lens-border/50 text-lens-text placeholder:text-lens-muted/50 focus:outline-none focus:border-lens-accent/50 focus:ring-1 focus:ring-lens-accent/20 transition-all"
            required
          />
        </div>
        <div>
          <label htmlFor="artist" className="block text-sm font-medium text-lens-muted mb-1.5">
            Artist
          </label>
          <input
            id="artist"
            type="text"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            placeholder="e.g. Ed Sheeran"
            className="w-full px-4 py-3 rounded-xl bg-lens-surface border border-lens-border/50 text-lens-text placeholder:text-lens-muted/50 focus:outline-none focus:border-lens-accent/50 focus:ring-1 focus:ring-lens-accent/20 transition-all"
            required
          />
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-lens-red/10 border border-lens-red/20 text-lens-red text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={!title.trim() || !artist.trim()}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-lens-accent to-amber-600 text-black font-semibold text-sm hover:shadow-lg hover:shadow-amber-500/25 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 active:scale-[0.98]"
        >
          Analyze Song →
        </button>
      </form>
    </div>
  )
}
