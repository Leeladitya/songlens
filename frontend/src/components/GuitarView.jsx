import React from 'react'

function DifficultyBadge({ level }) {
  const styles = {
    Easy: 'bg-lens-green/10 text-lens-green border-lens-green/20',
    Medium: 'bg-lens-accent/10 text-lens-accent border-lens-accent/20',
    Hard: 'bg-lens-red/10 text-lens-red border-lens-red/20',
  }

  return (
    <span className={`px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider font-semibold border ${styles[level] || styles.Medium}`}>
      {level}
    </span>
  )
}

function ChordCard({ chord }) {
  return (
    <div className="glass-card p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xl text-lens-text">{chord.play_as}</span>
        <DifficultyBadge level={chord.difficulty} />
      </div>
      {chord.original !== chord.play_as && (
        <p className="text-xs text-lens-muted">
          Originally: <span className="font-mono text-lens-text/60">{chord.original}</span> → play as <span className="font-mono text-lens-accent">{chord.play_as}</span> with capo
        </p>
      )}
      {chord.easier_alternative && (
        <div className="mt-1 p-2 rounded-lg bg-lens-green/5 border border-lens-green/10">
          <p className="text-xs text-lens-green">
            💡 Too hard? Try: <span className="font-semibold">{chord.easier_alternative}</span>
          </p>
        </div>
      )}
    </div>
  )
}

function StrumPattern({ pattern }) {
  // Parse pattern into visual representation
  const parts = pattern.split('(')
  const strumChars = parts[0].trim().split(/\s+/)
  const description = parts[1] ? parts[1].replace(')', '').trim() : ''

  return (
    <div className="glass-card p-5 sm:p-6">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-lens-accent uppercase tracking-wider mb-4">
        <span>🎵</span> Strumming Pattern
      </h3>
      <div className="flex justify-center gap-1 sm:gap-2 mb-4">
        {strumChars.map((char, i) => {
          const isDown = char.toUpperCase().startsWith('D')
          const isUp = char.toUpperCase().startsWith('U')
          const isDash = char === '—' || char === '-' || char === '–'

          return (
            <div key={i} className="flex flex-col items-center gap-1">
              <div className={`w-10 h-14 sm:w-12 sm:h-16 rounded-xl flex flex-col items-center justify-center text-lg font-bold transition-all ${
                isDown
                  ? 'bg-lens-accent/15 border border-lens-accent/30 text-lens-accent'
                  : isUp
                  ? 'bg-lens-purple/15 border border-lens-purple/30 text-lens-purple'
                  : 'bg-lens-surface border border-lens-border/30 text-lens-muted/40'
              }`}>
                {isDown && <span className="text-xl">↓</span>}
                {isUp && <span className="text-xl">↑</span>}
                {isDash && <span className="text-lg">—</span>}
                {!isDown && !isUp && !isDash && <span className="text-sm">{char}</span>}
              </div>
              <span className="text-[10px] font-mono text-lens-muted">
                {isDown ? 'D' : isUp ? 'U' : char}
              </span>
            </div>
          )
        })}
      </div>
      {description && (
        <p className="text-sm text-lens-muted text-center leading-relaxed">{description}</p>
      )}
    </div>
  )
}

function Section({ title, icon, children }) {
  return (
    <div className="glass-card p-5 sm:p-6">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-lens-accent uppercase tracking-wider mb-4">
        <span>{icon}</span> {title}
      </h3>
      {children}
    </div>
  )
}

export default function GuitarView({ guide }) {
  return (
    <div className="space-y-6">
      {/* Capo notice */}
      {guide.capo_position > 0 && guide.capo_note && (
        <div className="p-4 rounded-xl bg-lens-accent/5 border border-lens-accent/20">
          <div className="flex items-start gap-3">
            <span className="text-2xl shrink-0">🎸</span>
            <div>
              <p className="text-sm text-lens-accent font-semibold mb-1">
                Capo on Fret {guide.capo_position}
              </p>
              <p className="text-sm text-lens-muted leading-relaxed">{guide.capo_note}</p>
            </div>
          </div>
        </div>
      )}

      {/* Difficulty rating */}
      <div className="flex items-center gap-3 px-1">
        <span className="text-sm text-lens-muted">Overall Difficulty:</span>
        <span className={`px-3 py-1 rounded-lg text-sm font-semibold ${
          guide.difficulty_rating === 'Beginner-Friendly'
            ? 'bg-lens-green/10 text-lens-green border border-lens-green/20'
            : 'bg-lens-accent/10 text-lens-accent border border-lens-accent/20'
        }`}>
          {guide.difficulty_rating}
        </span>
      </div>

      {/* Chord cards */}
      <Section title="Chords to Play" icon="🎶">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {guide.open_chords.map((chord, i) => (
            <ChordCard key={i} chord={chord} />
          ))}
        </div>
      </Section>

      {/* Strumming pattern */}
      <StrumPattern pattern={guide.strumming_pattern} />

      {/* Chord transitions */}
      {guide.chord_transitions.length > 0 && (
        <Section title="Chord Transition Tips" icon="🔄">
          <div className="space-y-3">
            {guide.chord_transitions.map((tip, i) => (
              <div key={i} className="flex gap-3 items-start">
                <span className="shrink-0 w-6 h-6 rounded-md bg-lens-purple/10 text-lens-purple text-xs font-bold flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <p className="text-sm text-lens-muted leading-relaxed">{tip}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Beginner encouragement */}
      <div className="p-5 rounded-xl bg-gradient-to-r from-lens-green/5 to-lens-accent/5 border border-lens-green/10">
        <p className="text-sm text-lens-text font-medium mb-1">🌟 Remember</p>
        <p className="text-sm text-lens-muted leading-relaxed">
          You don't need to play it perfectly — just getting the chord changes roughly in time with the song
          is a huge win. Speed up gradually. Every guitarist started exactly where you are now.
        </p>
      </div>
    </div>
  )
}
