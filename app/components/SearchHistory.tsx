'use client'

import { useEffect, useState } from 'react'

interface SearchHistoryItem {
  url: string
  channelName: string
  avatarUrl?: string
  analyzedAt: number
}

interface SearchHistoryProps {
  onSelect: (url: string) => void
}

const STORAGE_KEY = 'vidmetrics-search-history'
const MAX_ITEMS = 8

export function saveToHistory(url: string, channelName: string, avatarUrl?: string) {
  try {
    const existing = getHistory()
    // Remove if already exists
    const filtered = existing.filter(item => item.url !== url)
    filtered.unshift({ url, channelName, avatarUrl, analyzedAt: Date.now() })
    // Keep max items
    const trimmed = filtered.slice(0, MAX_ITEMS)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed))
  } catch {}
}

export function getHistory(): SearchHistoryItem[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function removeFromHistory(url: string) {
  try {
    const existing = getHistory()
    const filtered = existing.filter(item => item.url !== url)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
  } catch {}
}

export default function SearchHistory({ onSelect }: SearchHistoryProps) {
  const [history, setHistory] = useState<SearchHistoryItem[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    setHistory(getHistory())
  }, [])

  if (!mounted || history.length === 0) return null

  const handleRemove = (e: React.MouseEvent, url: string) => {
    e.stopPropagation()
    removeFromHistory(url)
    setHistory(getHistory())
  }

  const formatTimeAgo = (ts: number) => {
    const diff = Date.now() - ts
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    if (days < 7) return `${days}d ago`
    return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <div className="animate-fade-in" style={{ marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <span className="label-medium" style={{ color: 'var(--text-muted)' }}>
          Recent Searches
        </span>
        <button
          className="btn-text"
          style={{ fontSize: '0.6875rem', padding: '0.25rem 0.5rem' }}
          onClick={() => {
            localStorage.removeItem(STORAGE_KEY)
            setHistory([])
          }}
        >
          Clear all
        </button>
      </div>
      <div className="card" style={{ padding: '0.375rem' }}>
        {history.map((item) => (
          <button
            key={item.url}
            className="history-item"
            onClick={() => onSelect(item.url)}
          >
            {item.avatarUrl ? (
              <img
                src={item.avatarUrl}
                alt=""
                style={{
                  width: '1.75rem',
                  height: '1.75rem',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  flexShrink: 0,
                }}
              />
            ) : (
              <div
                style={{
                  width: '1.75rem',
                  height: '1.75rem',
                  borderRadius: '50%',
                  background: 'var(--bg-elevated)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="var(--text-muted)">
                  <path d="M3 3v18h18V3H3zm4 14V7l10 5-10 5z" />
                </svg>
              </div>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                className="title-medium"
                style={{
                  color: 'var(--text)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  fontSize: '0.8125rem',
                }}
              >
                {item.channelName}
              </div>
              <div className="label-small" style={{ color: 'var(--text-muted)', marginTop: '0.125rem' }}>
                {formatTimeAgo(item.analyzedAt)}
              </div>
            </div>
            <button
              className="history-item-remove"
              onClick={(e) => handleRemove(e, item.url)}
              aria-label="Remove from history"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </button>
        ))}
      </div>
    </div>
  )
}
