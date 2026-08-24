import React, { useState, useRef, useEffect, useCallback } from 'react'
import { useScheduleStore } from '../store/useScheduleStore'
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts'
import { useToast } from '../hooks/useToast'
import { EXAMPLE_SCHEDULE, GEMINI_PROMPT, GEMINI_VISION_PROMPT } from '../constants'
import { parseGeminiResponse } from '../utils/calendarUtils'
import type { Course } from '../utils/calendarUtils'
import type { Schedule } from '../store/useScheduleStore'

// ─── Spinner ──────────────────────────────────────────────────────────────────
function Spinner() {
  return (
    <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

// ─── Image state shape ────────────────────────────────────────────────────────
interface PastedImage {
  dataUrl: string
  base64: string
  mimeType: string
}

export default function InputSection() {
  const { apiKey, isLoading, error, setIsLoading, setError, setTokenUsage, addSchedule } =
    useScheduleStore()
  const { toast } = useToast()

  const [text, setText] = useState('')
  const [charCount, setCharCount] = useState(0)
  const [pastedImage, setPastedImage] = useState<PastedImage | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => setCharCount(text.length), [text])

  // ─── Read an image file → base64 state ────────────────────────────────────
  const readImageFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Only image files are supported (PNG, JPG, WebP)')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result as string
      const base64 = dataUrl.split(',')[1]
      setPastedImage({ dataUrl, base64, mimeType: file.type })
      toast('Image attached! Hit Generate to parse', 'success')
    }
    reader.readAsDataURL(file)
  }, [setError, toast])

  // ─── Clipboard paste handler ──────────────────────────────────────────────
  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const items = e.clipboardData.items
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        e.preventDefault()
        const file = item.getAsFile()
        if (file) readImageFile(file)
        return
      }
    }
    // Text paste falls through naturally
  }, [readImageFile])

  // ─── Drag & drop handlers ────────────────────────────────────────────────
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])
  const handleDragLeave = useCallback(() => setIsDragging(false), [])
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) readImageFile(file)
  }, [readImageFile])

  // ─── File input handler ───────────────────────────────────────────────────
  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) readImageFile(file)
    // Reset so same file can be selected again
    e.target.value = ''
  }, [readImageFile])

  // ─── Generate schedule via Gemini ─────────────────────────────────────────
  const handleGenerate = async () => {
    const trimmed = text.trim()
    const hasText = trimmed.length > 0
    const hasImage = !!pastedImage

    if (!hasText && !hasImage) {
      setError('Please paste your schedule (text or image) first')
      return
    }
    if (!apiKey) {
      setError('API key is not configured in .env.local')
      return
    }

    setIsLoading(true)
    setError(null)
    setTokenUsage(null)

    try {
      const { GoogleGenerativeAI } = await import('@google/generative-ai')
      const genAI = new GoogleGenerativeAI(apiKey)
      const model = genAI.getGenerativeModel({ model: 'gemini-3.6-flash' })

      let result
      console.log('🚀 [Gemini] Starting generation process...')
      console.time('gemini-request')
      
      if (hasImage) {
        console.log('📸 [Gemini] Sending multimodal request (image + text)...')
        // Multimodal: image + optional text
        const imagePart = {
          inlineData: {
            data: pastedImage.base64,
            mimeType: pastedImage.mimeType,
          },
        }
        const promptText = GEMINI_VISION_PROMPT + (hasText ? trimmed : '')
        result = await model.generateContent([promptText, imagePart])
      } else {
        console.log('📝 [Gemini] Sending text-only request...')
        // Text only
        result = await model.generateContent(GEMINI_PROMPT + trimmed)
      }

      console.timeEnd('gemini-request')
      
      const response = result.response
      const raw = response.text()
      
      console.log('✅ [Gemini] Response received!')
      console.log('raw output:', raw)

      // Token usage
      const usage = response.usageMetadata
      if (usage) {
        console.log(`📊 [Gemini] Token usage: ${usage.promptTokenCount} prompt + ${usage.candidatesTokenCount} response = ${usage.totalTokenCount} total`)
        setTokenUsage({
          prompt: usage.promptTokenCount ?? 0,
          response: usage.candidatesTokenCount ?? 0,
        })
      }

      const parsed = parseGeminiResponse(raw)
      console.log(`🧠 [Gemini] Parsed ${parsed.length} courses from the response.`)
      
      if (!parsed.length) throw new Error('No courses found in the response')

      const courses: Course[] = parsed.map((c, i) => ({
        ...c,
        id: `course-${Date.now()}-${i}`,
        colorIndex: i,
      }))

      const schedule: Schedule = {
        id: `sched-${Date.now()}`,
        name: `Schedule ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
        rawText: trimmed || '(from image)',
        courses,
        createdAt: Date.now(),
      }

      addSchedule(schedule)
      toast(`Found ${courses.length} course${courses.length !== 1 ? 's' : ''}!`, 'success')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err)
      if (msg.includes('API_KEY_INVALID') || msg.includes('API key')) {
        setError('Invalid API key. Double-check your Gemini API key')
      } else if (msg.includes('SAFETY')) {
        setError('Content blocked by safety filters. Try rephrasing')
      } else {
        setError(`Something went wrong: ${msg}`)
      }
    } finally {
      setIsLoading(false)
    }
  }

  useKeyboardShortcuts({
    'cmd+enter': () => { if (!isLoading) handleGenerate() },
  })

  const loadExample = () => {
    setText(EXAMPLE_SCHEDULE)
    textareaRef.current?.focus()
  }

  return (
    <div
      className={`glass-card p-8 fade-in ${isDragging ? 'drop-zone-active' : ''}`}
      style={{ animationDelay: '0.1s', position: 'relative' }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            fontSize: '1rem',
            color: 'var(--text-primary)',
            marginBottom: '0.2rem',
          }}>
            Paste your schedule
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Text, image, or drag & drop — Gemini handles it all
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
            id="file-upload-input"
          />
          <button className="btn-ghost" onClick={() => fileInputRef.current?.click()} id="upload-image-btn">
            📎 Upload
          </button>
          <button className="btn-ghost" onClick={loadExample} id="load-example-btn">
            Load example
          </button>
        </div>
      </div>

      {/* Textarea */}
      <textarea
        ref={textareaRef}
        id="schedule-textarea"
        className="schedule-textarea"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onPaste={handlePaste}
        placeholder={`Paste text or press Ctrl+V to paste an image…\n\ne.g. CS101 - Mon/Wed 9am-10:15am, Room 305\nPSY202 - Tue/Thu 1pm-2:30pm, Room 102`}
        spellCheck={false}
      />

      {/* Image preview */}
      {pastedImage && (
        <div style={{ marginTop: '0.75rem' }} className="fade-in">
          <div className="image-preview">
            <img src={pastedImage.dataUrl} alt="Pasted schedule" />
            <button
              className="image-preview-remove"
              onClick={() => setPastedImage(null)}
              title="Remove image"
            >
              ✕
            </button>
          </div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)', marginLeft: '0.5rem' }}>
            Image attached — will be sent to Gemini Vision
          </span>
        </div>
      )}

      {/* Footer row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.75rem', gap: '0.75rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>
            {charCount} chars
          </span>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>
            <kbd>⌘</kbd> + <kbd>↵</kbd> to generate
          </span>
        </div>

        <button
          id="generate-btn"
          className="btn-primary"
          onClick={handleGenerate}
          disabled={isLoading}
        >
          {isLoading ? <><Spinner /> Processing…</> : <>Generate Schedule</>}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div style={{
          marginTop: '0.75rem',
          padding: '0.75rem 1rem',
          background: 'var(--toast-error-bg)',
          border: '1px solid var(--toast-error-border)',
          borderRadius: '0.75rem',
          fontSize: '0.85rem',
          color: 'var(--toast-error-text)',
        }}>
          {error}
        </div>
      )}
    </div>
  )
}
