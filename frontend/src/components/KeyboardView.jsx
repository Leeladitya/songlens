import React, { useState } from 'react'

// Piano visualization
const WHITE_KEYS = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const BLACK_KEYS = { 'C#': 0, 'D#': 1, 'F#': 3, 'G#': 4, 'A#': 5 }
const BLACK_KEY_ALIASES = { 'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#' }

function normalizeNote(note) {
  return BLACK_KEY_ALIASES[note] || note
}

function PianoOctave({ highlightNotes = [], octaveLabel = '' }) {
  const keyWidth = 40
  const keyHeight = 140
  const blackKeyWidth = 26
  const blackKeyHeight = 88
  const totalWidth = WHITE_KEYS.length * keyWidth

  const normalized = highlightNotes.map(normalizeNote)
  const blackOffsets = [28, 68, null, 148, 188, 228]

  return (
    <div className="relative inline-block" style={{ width: totalWidth, height: keyHeight }}>
      {/* White keys */}
      {WHITE_KEYS.map((note, i) => {
        const isActive = normalized.includes(note)
        return (
          <div
            key={note}
            className={`piano-key-white ${isActive ? 'active' : ''}`}
            style={{
              position: 'absolute',
              left: i * keyWidth,
              width: keyWidth - 2,
              height: keyHeight,
            }}
          >
            <span className={`absolute bottom-2 left-1/2 -translate-x-1/2 text-xs font-mono ${
              isActive ? 'text-amber-900 font-bold' : 'text-gray-400'
            }`}>
              {note}
            </span>
          </div>
        )
      })}
      {/* Black keys */}
      {Object.entries(BLACK_KEYS).map(([note, whiteIdx]) => {
        const isActive = normalized.includes(note)
        const left = blackOffsets[whiteIdx]
        if (left == null) return null
        return (
          <div
            key={note}
            className={`piano-key-black ${isActive ? 'active' : ''}`}
            style={{
              left,
              width: blackKeyWidth,
              height: blackKeyHeight,
              top: 0,
            }}
          >
            <span className={`absolute bottom-2 left-1/2 -translate-x-1/2 text-[9px] font-mono ${
              isActive ? 'text-amber-200 font-bold' : 'text-gray-500'
            }`}>
              {note}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function Section({ title, icon, children, className = '' }) {
  return (
    <div className={`glass-card p-5 sm:p-6 ${className}`}>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-lens-accent uppercase tracking-wider mb-4">
        <span>{icon}</span> {title}
      </h3>
      {children}
    </div>
  )
}

export default function KeyboardView({ guide, songKey }) {
  const [activeChordIdx, setActiveChordIdx] = useState(0)

  const activeChord = guide.chord_shapes[activeChordIdx]
  const activeNotes = activeChord?.notes || []

  return (
    <div className="space-y-6">
      {/* Transposition notice */}
      {guide.transposition_note && (
        <div className="p-4 rounded-xl bg-lens-accent/5 border border-lens-accent/20">
          <p className="text-sm text-lens-accent font-medium mb-1">💡 Tip: Try an easier key first</p>
          <p className="text-sm text-lens-muted leading-relaxed">{guide.transposition_note}</p>
        </div>
      )}

      {/* Interactive piano */}
      <Section title="Chord Piano View" icon="🎹" className="overflow-x-auto">
        <div className="flex flex-wrap gap-2 mb-5">
          {guide.chord_shapes.map((chord, i) => (
            <button
              key={i}
              onClick={() => setActiveChordIdx(i)}
              className={`px-4 py-2 rounded-lg text-sm font-mono transition-all ${
                i === activeChordIdx
                  ? 'bg-lens-accent text-black font-bold shadow-lg shadow-amber-500/20'
                  : 'bg-lens-surface border border-lens-border/50 text-lens-muted hover:text-lens-text'
              }`}
            >
              {chord.chord}
            </button>
          ))}
        </div>

        <div className="flex justify-center pb-2">
          <PianoOctave highlightNotes={activeNotes} />
        </div>

        {activeChord && (
          <div className="mt-4 text-center">
            <p className="font-mono text-lg text-lens-text">
              {activeChord.chord} = <span className="text-lens-accent">{activeChord.keys_to_press}</span>
            </p>
            <p className="text-sm text-lens-muted mt-1">{activeChord.tip}</p>
          </div>
        )}
      </Section>

      {/* Hand roles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Section title="Left Hand (Chords)" icon="🫲">
          <p className="text-sm text-lens-muted leading-relaxed">{guide.left_hand_role}</p>
        </Section>
        <Section title="Right Hand (Melody)" icon="🫱">
          <p className="text-sm text-lens-muted leading-relaxed">{guide.right_hand_role}</p>
        </Section>
      </div>

      {/* Melody notes */}
      <Section title="Key Melody Notes" icon="🎶">
        <div className="flex flex-wrap gap-2 mb-4">
          {guide.melody_notes.map((note, i) => (
            <span key={i} className="px-4 py-2 rounded-xl bg-lens-purple/10 border border-lens-purple/20 text-lens-purple font-mono text-lg">
              {note}
            </span>
          ))}
        </div>
        <p className="text-sm text-lens-muted">
          These are the main notes of the melody. Play them one at a time with your right hand, following along with the song.
        </p>
      </Section>

      {/* Practice order */}
      <Section title="How to Practice" icon="📋">
        <div className="space-y-3">
          {guide.practice_order.map((step, i) => (
            <div key={i} className="flex gap-3 items-start">
              <span className="shrink-0 w-7 h-7 rounded-lg bg-lens-accent/10 text-lens-accent text-xs font-bold flex items-center justify-center mt-0.5">
                {i + 1}
              </span>
              <p className="text-sm text-lens-muted leading-relaxed">{step}</p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
