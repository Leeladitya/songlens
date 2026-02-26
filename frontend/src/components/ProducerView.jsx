import React from 'react'

function AnalysisSection({ title, icon, content, delay = 0 }) {
  return (
    <div
      className="glass-card p-5 sm:p-6 animate-slide-up opacity-0"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'forwards' }}
    >
      <h3 className="flex items-center gap-2 text-sm font-semibold text-lens-purple uppercase tracking-wider mb-3">
        <span className="text-base">{icon}</span> {title}
      </h3>
      <p className="text-sm text-lens-muted leading-relaxed whitespace-pre-line">{content}</p>
    </div>
  )
}

export default function ProducerView({ analysis, song }) {
  const sections = [
    {
      title: 'Scale & Mode',
      icon: '🎼',
      content: analysis.scale_explanation,
    },
    {
      title: 'Chord Progression Feel',
      icon: '🔗',
      content: analysis.chord_progression_feel,
    },
    {
      title: 'Arrangement Breakdown',
      icon: '🏗️',
      content: analysis.arrangement_breakdown,
    },
    {
      title: 'Production Signature',
      icon: '🎛️',
      content: analysis.production_signature,
    },
    {
      title: 'Compositional Techniques',
      icon: '🧩',
      content: analysis.compositional_techniques,
    },
    {
      title: 'Influences & Genre Context',
      icon: '🌍',
      content: analysis.influences_and_context,
    },
  ]

  return (
    <div className="space-y-5">
      {/* Intro card */}
      <div className="p-5 rounded-xl bg-gradient-to-r from-lens-purple/5 to-lens-blue/5 border border-lens-purple/10">
        <p className="text-sm text-lens-text font-medium mb-1">
          🎛️ Inside the Studio: <span className="text-lens-purple">{song.title}</span>
        </p>
        <p className="text-sm text-lens-muted leading-relaxed">
          This breakdown explains how the song was built — from the musical choices that create its
          emotional impact to the production techniques that give it its signature sound. No jargon, just insights.
        </p>
      </div>

      {/* Analysis sections */}
      {sections.map((section, i) => (
        <AnalysisSection
          key={section.title}
          title={section.title}
          icon={section.icon}
          content={section.content}
          delay={i * 80}
        />
      ))}
    </div>
  )
}
