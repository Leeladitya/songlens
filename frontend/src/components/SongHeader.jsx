import React from 'react'

function StatBadge({ label, value, color = 'accent' }) {
  const colors = {
    accent: 'bg-lens-accent/10 text-lens-accent border-lens-accent/20',
    purple: 'bg-lens-purple/10 text-lens-purple border-lens-purple/20',
    blue: 'bg-lens-blue/10 text-lens-blue border-lens-blue/20',
    green: 'bg-lens-green/10 text-lens-green border-lens-green/20',
  }

  return (
    <div className={`px-3 py-2 rounded-xl border ${colors[color]}`}>
      <p className="text-[10px] uppercase tracking-wider opacity-70 mb-0.5">{label}</p>
      <p className="text-sm font-semibold">{value}</p>
    </div>
  )
}

function EnergyBar({ label, value }) {
  if (value == null) return null
  const pct = Math.round(value * 100)
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-lens-muted w-24 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-lens-border/50 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-lens-accent to-amber-400 rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs font-mono text-lens-muted w-8 text-right">{pct}%</span>
    </div>
  )
}

export default function SongHeader({ song, profile, chords }) {
  return (
    <div className="glass-card p-6 sm:p-8 glow-accent animate-slide-up">
      <div className="flex flex-col sm:flex-row gap-6">
        {/* Album art / placeholder */}
        <div className="shrink-0">
          {song.cover_url ? (
            <img
              src={song.cover_url}
              alt={`${song.title} album art`}
              className="w-32 h-32 sm:w-36 sm:h-36 rounded-xl object-cover shadow-xl shadow-black/30"
            />
          ) : (
            <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-xl bg-gradient-to-br from-lens-purple/30 to-lens-accent/30 flex items-center justify-center text-5xl shadow-xl">
              🎵
            </div>
          )}
        </div>

        {/* Song info */}
        <div className="flex-1 min-w-0">
          <p className="text-xs text-lens-accent uppercase tracking-widest mb-1 font-medium">Now Analyzing</p>
          <h2 className="font-display text-3xl sm:text-4xl text-lens-text truncate leading-tight mb-1">{song.title}</h2>
          <p className="text-lg text-lens-muted mb-1">{song.artist}</p>
          {(song.album || song.year) && (
            <p className="text-sm text-lens-muted/60">
              {song.album}{song.album && song.year ? ' · ' : ''}{song.year}
              {song.genre ? ` · ${song.genre}` : ''}
            </p>
          )}

          {/* Streaming links */}
          {(song.spotify_url || song.apple_music_url) && (
            <div className="flex gap-2 mt-3">
              {song.spotify_url && (
                <a href={song.spotify_url} target="_blank" rel="noopener noreferrer"
                   className="text-xs px-3 py-1 rounded-full bg-[#1DB954]/10 text-[#1DB954] border border-[#1DB954]/20 hover:bg-[#1DB954]/20 transition-colors">
                  Spotify ↗
                </a>
              )}
              {song.apple_music_url && (
                <a href={song.apple_music_url} target="_blank" rel="noopener noreferrer"
                   className="text-xs px-3 py-1 rounded-full bg-[#fc3c44]/10 text-[#fc3c44] border border-[#fc3c44]/20 hover:bg-[#fc3c44]/20 transition-colors">
                  Apple Music ↗
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Musical stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
        <StatBadge label="Key" value={profile.key} color="accent" />
        <StatBadge label="BPM" value={profile.bpm} color="purple" />
        <StatBadge label="Mode" value={profile.mode} color="blue" />
        <StatBadge label="Time Sig" value={profile.time_signature} color="green" />
      </div>

      {/* Chord progression */}
      <div className="mt-4">
        <p className="text-xs text-lens-muted uppercase tracking-widest mb-2">Chord Progression</p>
        <div className="flex flex-wrap gap-2">
          {chords.map((chord, i) => (
            <React.Fragment key={i}>
              <span className="px-3 py-1.5 rounded-lg bg-lens-surface border border-lens-border/50 font-mono text-sm text-lens-text">
                {chord}
              </span>
              {i < chords.length - 1 && (
                <span className="text-lens-muted self-center text-xs">→</span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Energy bars */}
      {(profile.energy != null || profile.danceability != null) && (
        <div className="mt-5 space-y-2">
          <EnergyBar label="Energy" value={profile.energy} />
          <EnergyBar label="Danceability" value={profile.danceability} />
          <EnergyBar label="Mood (Valence)" value={profile.valence} />
        </div>
      )}
    </div>
  )
}
