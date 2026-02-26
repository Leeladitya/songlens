import React, { useState } from 'react'

export default function JsonExport({ data }) {
  const [copied, setCopied] = useState(false)

  const jsonStr = JSON.stringify(data, null, 2)

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonStr)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const blob = new Blob([jsonStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `songlens_${data.song.title.replace(/\s+/g, '_').toLowerCase()}_${data.song.artist.replace(/\s+/g, '_').toLowerCase()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Compute stats
  const totalKeys = jsonStr.split('\n').length
  const sizeKB = (new Blob([jsonStr]).size / 1024).toFixed(1)

  return (
    <div className="space-y-5">
      {/* Info card */}
      <div className="p-4 rounded-xl bg-lens-blue/5 border border-lens-blue/10">
        <p className="text-sm text-lens-text font-medium mb-1">{ } Developer Export</p>
        <p className="text-sm text-lens-muted leading-relaxed">
          The full musical analysis as structured JSON — ready for use in your own apps,
          learning platforms, recommendation engines, or any downstream application.
        </p>
      </div>

      {/* Stats */}
      <div className="flex gap-4 text-xs text-lens-muted">
        <span className="px-3 py-1 rounded-lg bg-lens-surface border border-lens-border/50">
          {totalKeys} lines
        </span>
        <span className="px-3 py-1 rounded-lg bg-lens-surface border border-lens-border/50">
          {sizeKB} KB
        </span>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleDownload}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-lens-accent to-amber-600 text-black font-semibold text-sm hover:shadow-lg hover:shadow-amber-500/25 transition-all active:scale-[0.98]"
        >
          ↓ Download .json
        </button>
        <button
          onClick={handleCopy}
          className="px-5 py-2.5 rounded-xl glass-card text-sm text-lens-muted hover:text-lens-text transition-all active:scale-[0.98]"
        >
          {copied ? '✓ Copied!' : '⎘ Copy to Clipboard'}
        </button>
      </div>

      {/* JSON preview */}
      <div className="glass-card overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 border-b border-lens-border/30 bg-lens-surface/50">
          <span className="text-xs text-lens-muted font-mono">
            songlens_{data.song.title.replace(/\s+/g, '_').toLowerCase()}.json
          </span>
          <span className="text-[10px] text-lens-muted uppercase tracking-wider">Preview</span>
        </div>
        <pre className="p-4 overflow-x-auto text-xs leading-relaxed font-mono text-lens-muted max-h-[500px] overflow-y-auto">
          <code>{jsonStr}</code>
        </pre>
      </div>
    </div>
  )
}
