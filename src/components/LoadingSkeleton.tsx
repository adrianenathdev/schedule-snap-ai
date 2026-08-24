import React from 'react'

export default function LoadingSkeleton() {
  return (
    <div className="fade-in" style={{ animationDelay: '0.2s' }}>
      {/* Toolbar skeleton */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', alignItems: 'center' }}>
        <div className="skeleton" style={{ width: 120, height: 24 }} />
        <div className="skeleton" style={{ width: 60, height: 24, borderRadius: '999px' }} />
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
          <div className="skeleton" style={{ width: 90, height: 30, borderRadius: '0.75rem' }} />
          <div className="skeleton" style={{ width: 100, height: 30, borderRadius: '0.75rem' }} />
        </div>
      </div>

      {/* Legend skeleton */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        {[80, 110, 95, 70].map((w, i) => (
          <div key={i} className="skeleton" style={{ width: w, height: 24, borderRadius: '999px' }} />
        ))}
      </div>

      {/* Calendar skeleton */}
      <div className="glass" style={{ padding: '1rem', overflow: 'hidden' }}>
        {/* Header row */}
        <div style={{ display: 'grid', gridTemplateColumns: '64px repeat(7, 1fr)', gap: 4, marginBottom: '0.5rem' }}>
          <div />
          {['M','T','W','Th','F','Sa','Su'].map((d) => (
            <div key={d} className="skeleton" style={{ height: 28, borderRadius: '0.35rem' }} />
          ))}
        </div>

        {/* Row blocks */}
        {Array.from({ length: 8 }).map((_, row) => (
          <div key={row} style={{ display: 'grid', gridTemplateColumns: '64px repeat(7, 1fr)', gap: 4, marginBottom: 4 }}>
            <div className="skeleton" style={{ height: 20, borderRadius: '0.25rem', opacity: row % 2 === 0 ? 1 : 0.3 }} />
            {Array.from({ length: 7 }).map((_, col) => (
              <div
                key={col}
                className={Math.random() > 0.85 ? 'skeleton' : ''}
                style={{
                  height: 20,
                  borderRadius: '0.35rem',
                  background: Math.random() > 0.85 ? undefined : 'rgba(255,255,255,0.02)',
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
