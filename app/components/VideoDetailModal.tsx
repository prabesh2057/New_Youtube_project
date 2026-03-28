'use client'

import { useEffect, useState } from 'react'
import { Video } from '@/lib/types'
import { useToast } from './Toast'

interface VideoDetailModalProps {
  video: Video
  rank?: number
  onClose: () => void
}

export default function VideoDetailModal({ video, rank, onClose }: VideoDetailModalProps) {
  const [exiting, setExiting] = useState(false)
  const { addToast } = useToast()

  const engagement = video.viewCount > 0
    ? ((video.likeCount || 0) + (video.commentCount || 0)) / video.viewCount * 100
    : 0

  const likeToViewRatio = video.viewCount > 0
    ? ((video.likeCount || 0) / video.viewCount * 100)
    : 0

  const commentToViewRatio = video.viewCount > 0
    ? ((video.commentCount || 0) / video.viewCount * 100)
    : 0

  const handleClose = () => {
    setExiting(true)
    setTimeout(onClose, 180)
  }

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`https://youtube.com/watch?v=${video.id}`)
    addToast('Video link copied!', 'success')
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [])

  const fmt = (n: number) => Intl.NumberFormat('en', { notation: 'compact' }).format(n)
  const fmtFull = (n: number) => n.toLocaleString()

  const getEngagementLevel = (rate: number) => {
    if (rate >= 10) return { label: 'Viral', color: 'var(--red)', cls: 'viral' }
    if (rate >= 5) return { label: 'High', color: 'var(--green)', cls: 'high' }
    if (rate >= 2) return { label: 'Medium', color: 'var(--amber)', cls: 'medium' }
    return { label: 'Low', color: 'var(--text-muted)', cls: 'low' }
  }

  const engLevel = getEngagementLevel(engagement)

  return (
    <div
      className={`modal-overlay ${exiting ? 'exiting' : ''}`}
      onClick={handleClose}
    >
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        {/* Hero image */}
        <div style={{ position: 'relative' }}>
          <img
            src={video.thumbnail}
            alt={video.title}
            style={{
              width: '100%',
              height: '14rem',
              objectFit: 'cover',
              display: 'block',
              borderRadius: '1rem 1rem 0 0',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)',
              borderRadius: '1rem 1rem 0 0',
            }}
          />

          {/* Close button */}
          <button
            onClick={handleClose}
            style={{
              position: 'absolute',
              top: '0.75rem',
              right: '0.75rem',
              width: '2rem',
              height: '2rem',
              borderRadius: '50%',
              background: 'rgba(0,0,0,0.6)',
              border: 'none',
              color: '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backdropFilter: 'blur(8px)',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          {/* Duration & Rank */}
          <div style={{ position: 'absolute', bottom: '0.75rem', right: '0.75rem', display: 'flex', gap: '0.375rem' }}>
            <span className="label-small" style={{ background: 'rgba(0,0,0,0.8)', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '0.25rem' }}>
              {video.duration}
            </span>
          </div>
          {rank && rank <= 3 && (
            <div style={{ position: 'absolute', bottom: '0.75rem', left: '0.75rem' }}>
              <span className="label-small" style={{
                background: rank === 1 ? 'var(--gold)' : rank === 2 ? 'var(--silver)' : 'var(--bronze)',
                color: rank === 1 ? '#1a1a00' : rank === 2 ? '#1a1a1a' : '#fff',
                padding: '0.2rem 0.5rem',
                borderRadius: '9999px',
                fontWeight: 700,
              }}>
                #{rank} Top Performer
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div style={{ padding: '1.5rem' }}>
          <h2 className="headline-medium" style={{ color: 'var(--text)', marginBottom: '0.375rem', lineHeight: 1.3 }}>
            {video.title}
          </h2>
          <p className="body-small" style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Published {new Date(video.publishedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </p>

          {/* Stats Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div className="card-elevated" style={{ padding: '1rem', textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem', marginBottom: '0.25rem' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--blue)">
                  <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
                </svg>
                <span className="title-medium" style={{ color: 'var(--text)' }}>{fmt(video.viewCount)}</span>
              </div>
              <div className="label-small" style={{ color: 'var(--text-muted)' }}>Views</div>
              <div className="label-small" style={{ color: 'var(--text-muted)', marginTop: '0.25rem', fontSize: '0.625rem' }}>{fmtFull(video.viewCount)}</div>
            </div>
            <div className="card-elevated" style={{ padding: '1rem', textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem', marginBottom: '0.25rem' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--red)">
                  <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
                </svg>
                <span className="title-medium" style={{ color: 'var(--text)' }}>{fmt(video.likeCount || 0)}</span>
              </div>
              <div className="label-small" style={{ color: 'var(--text-muted)' }}>Likes</div>
              <div className="label-small" style={{ color: 'var(--text-muted)', marginTop: '0.25rem', fontSize: '0.625rem' }}>{likeToViewRatio.toFixed(2)}% of views</div>
            </div>
            <div className="card-elevated" style={{ padding: '1rem', textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem', marginBottom: '0.25rem' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--amber)">
                  <path d="M21.99 4c0-1.1-.89-2-1.99-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18z" />
                </svg>
                <span className="title-medium" style={{ color: 'var(--text)' }}>{fmt(video.commentCount || 0)}</span>
              </div>
              <div className="label-small" style={{ color: 'var(--text-muted)' }}>Comments</div>
              <div className="label-small" style={{ color: 'var(--text-muted)', marginTop: '0.25rem', fontSize: '0.625rem' }}>{commentToViewRatio.toFixed(3)}% of views</div>
            </div>
          </div>

          {/* Engagement Rate */}
          <div className="card-elevated" style={{ padding: '1rem', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span className="label-medium" style={{ color: 'var(--text-muted)' }}>
                Engagement Rate
              </span>
              <span className="label-medium" style={{ color: engLevel.color, fontWeight: 700 }}>
                {engagement.toFixed(2)}% — {engLevel.label}
              </span>
            </div>
            <div className="engagement-bar" style={{ height: '6px' }}>
              <div
                className={`engagement-bar-fill ${engLevel.cls}`}
                style={{ width: `${Math.min(engagement * 5, 100)}%` }}
              />
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
            <a
              href={`https://youtube.com/watch?v=${video.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-filled"
              style={{ textDecoration: 'none', flex: 1 }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 3v18h18V3H3zm4 14V7l10 5-10 5z" />
              </svg>
              Watch on YouTube
            </a>
            <button className="btn-outlined" onClick={handleCopyLink} style={{ flex: 1 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              Copy Link
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
