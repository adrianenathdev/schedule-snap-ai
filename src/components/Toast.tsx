import React from 'react'
import { useToastStore } from '../hooks/useToast'

export default function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts)
  const removeToast = useToastStore((s) => s.removeToast)

  if (!toasts.length) return null

  return (
    <div style={{ position: 'fixed', bottom: '1.5rem', right: '1.5rem', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast toast-${t.type}`}
          onClick={() => removeToast(t.id)}
          style={{ cursor: 'pointer' }}
        >
          <span style={{ marginRight: '0.5rem' }}>
            {t.type === 'success' ? '✅' : t.type === 'error' ? '❌' : '💡'}
          </span>
          {t.message}
        </div>
      ))}
    </div>
  )
}
