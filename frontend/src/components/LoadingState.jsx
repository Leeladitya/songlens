import React, { useState, useEffect } from 'react'

const STEPS = [
  { label: 'Looking up song data...', icon: '🔍', duration: 800 },
  { label: 'Fetching chord progressions...', icon: '🎶', duration: 1200 },
  { label: 'Analyzing musical profile...', icon: '📊', duration: 1000 },
  { label: 'Generating beginner guides...', icon: '🎹', duration: 1500 },
  { label: 'Building producer analysis...', icon: '🎛️', duration: 1000 },
]

export default function LoadingState() {
  const [activeStep, setActiveStep] = useState(0)

  useEffect(() => {
    if (activeStep < STEPS.length - 1) {
      const timer = setTimeout(
        () => setActiveStep((s) => s + 1),
        STEPS[activeStep].duration
      )
      return () => clearTimeout(timer)
    }
  }, [activeStep])

  return (
    <div className="max-w-md mx-auto mt-16 animate-fade-in">
      {/* Pulsing icon */}
      <div className="flex justify-center mb-8">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-lens-accent/20 to-lens-purple/20 border border-lens-accent/20 flex items-center justify-center animate-pulse-soft">
          <span className="text-4xl">{STEPS[activeStep].icon}</span>
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-3">
        {STEPS.map((step, i) => (
          <div
            key={i}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-500 ${
              i < activeStep
                ? 'bg-lens-green/5 border border-lens-green/10'
                : i === activeStep
                ? 'bg-lens-accent/5 border border-lens-accent/20'
                : 'bg-lens-surface/30 border border-transparent'
            }`}
          >
            <span className="text-lg w-6 text-center">
              {i < activeStep ? '✓' : i === activeStep ? step.icon : '○'}
            </span>
            <span className={`text-sm ${
              i < activeStep
                ? 'text-lens-green'
                : i === activeStep
                ? 'text-lens-accent font-medium'
                : 'text-lens-muted/40'
            }`}>
              {step.label}
            </span>
            {i === activeStep && (
              <div className="ml-auto flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-lens-accent animate-pulse" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-lens-accent animate-pulse" style={{ animationDelay: '200ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-lens-accent animate-pulse" style={{ animationDelay: '400ms' }} />
              </div>
            )}
          </div>
        ))}
      </div>

      <p className="text-center text-xs text-lens-muted mt-6">
        Assembling your complete musical breakdown...
      </p>
    </div>
  )
}
