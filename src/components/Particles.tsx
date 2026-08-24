import React from 'react'
import { useScheduleStore } from '../store/useScheduleStore'

// ─── Floating particles (Aesthetic theme only) ────────────────────────────────
const PARTICLE_COUNT = 22

const particleColors = [
  'rgba(167,139,250,0.6)',
  'rgba(236,72,153,0.5)',
  'rgba(56,189,248,0.5)',
  'rgba(52,211,153,0.4)',
]

interface Particle {
  id: number
  size: number
  x: number
  duration: number
  delay: number
  color: string
}

const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
  id: i,
  size: Math.random() * 4 + 1,
  x: Math.random() * 100,
  duration: Math.random() * 20 + 15,
  delay: Math.random() * 20,
  color: particleColors[Math.floor(Math.random() * particleColors.length)],
}))

export default function Particles() {
  const theme = useScheduleStore((s) => s.theme)

  // Aesthetic → floating dots
  if (theme === 'aesthetic') {
    return (
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
        {particles.map((p) => (
          <div
            key={p.id}
            className="particle"
            style={{
              width: p.size,
              height: p.size,
              left: `${p.x}%`,
              background: p.color,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              boxShadow: `0 0 ${p.size * 3}px ${p.color}`,
            }}
          />
        ))}
      </div>
    )
  }

  // Cyberpunk → grid lines
  if (theme === 'cyberpunk') {
    return <div className="cyber-grid" />
  }

  // Minimalist → nothing
  return null
}
