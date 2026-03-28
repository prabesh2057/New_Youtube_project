'use client'

import { Video } from '@/lib/types'
import { useToast } from './Toast'

interface VideoCardProps {
  video: Video
  rank?: number
  avgEngagement?: number
  onClick?: () => void
}

export default function VideoCard({ video, rank, avgEngagement, onClick }: VideoCardProps) {
  const isTop3 = rank !== undefined && rank <= 3
  const { addToast } = useToast()

  const rankColors: Record<number, { bg: string; text: string }> = {
    1: { bg: 'var(--gold)', text: '#1a1a00' },
    2: { bg: 'var(--silver)', text: '#1a1a1a' },
    3: { bg: 'var(--bronze)', text: '#ffffff' },
  }

  const engagement = video.viewCount > 0
    ? ((video.likeCount || 0) + (video.commentCount || 0)) / video.viewCount
    : 0
  const engagementPct = engagement * 100
  const isTrending = avgEngagement !== undefined && avgEngagement > 0 && engagement > avgEngagement * 1.5

  const daysSincePublished = (Date.now() - new Date(video.publishedDate).getTime()) / (1000 * 60 * 60 * 24)
  const isRecent = daysSincePublished <= 7

  const getEngagementClass = () => {
    if (engagementPct >= 10) return 'viral'
    if (engagementPct >= 5) return 'high'
    if (engagementPct >= 2) return 'medium'
    return 'low'
  }

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation()
    navigator.clipboard.writeText(`https://youtube.com/watch?v=${video.id}`)
    addToast('Video link copied!', 'success')
  }

  return (
    <div
      className="card"
      style={{
        overflow: 'hidden',
        cursor: 'pointer',
        position: 'relative',
        transition: 'transform 200ms var(--ease-out), border-color 200ms var(--ease-default)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)'
        e.currentTarget.style.borderColor = 'var(--border)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.borderColor = 'var(--border-subtle)'
      }}
      onClick={onClick}
    >
      {/* Thumbnail */}
      <div style={{ position: 'relative', overflow: 'hidden' }}>
        <img
          src={video.thumbnail}
          alt={video.title}
          style={{
            width: '100%',
            height: '10rem',
            objectFit: 'cover',
            display: 'block',
          }}
        />

        {/* Duration */}
        <span
          className="label-small"
          style={{
            position: 'absolute',
            bottom: '0.5rem',
            right: '0.5rem',
            background: 'rgba(0, 0, 0, 0.8)',
            color: '#fff',
            padding: '0.15rem 0.4rem',
            borderRadius: '0.25rem',
          }}
        >
          {video.duration}
        </span>

        {/* Copy link button */}
        <button className="copy-btn" onClick={handleCopy}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          Copy
        </button>

        {/* Rank badge */}
        {isTop3 && (
          <span
            className="label-small"
            style={{
              position: 'absolute',
              top: '0.5rem',
              left: '0.5rem',
              background: rankColors[rank!].bg,
              color: rankColors[rank!].text,
              padding: '0.2rem 0.5rem',
              borderRadius: '9999px',
              fontWeight: 700,
            }}
          >
            #{rank}
          </span>
        )}

        {/* Status badges */}
        <div
          style={{
            position: 'absolute',
            top: '0.5rem',
            right: '0.5rem',
            display: 'flex',
            gap: '0.25rem',
          }}
        >
          {isTrending && (
            <span
              className="label-small"
              style={{
                background: 'var(--red)',
                color: '#fff',
                padding: '0.15rem 0.4rem',
                borderRadius: '9999px',
                fontWeight: 600,
              }}
            >
              🔥 Hot
            </span>
          )}
          {isRecent && (
            <span
              className="label-small"
              style={{
                background: 'var(--green)',
                color: '#fff',
                padding: '0.15rem 0.4rem',
                borderRadius: '9999px',
                fontWeight: 600,
              }}
            >
              New
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '0.875rem 1rem' }}>
        <h3
          className="title-medium"
          style={{
            color: 'var(--text)',
            marginBottom: '0.375rem',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            lineHeight: '1.4',
          }}
        >
          {video.title}
        </h3>
        <div
          className="body-small"
          style={{ color: 'var(--text-muted)', marginBottom: '0.625rem' }}
        >
          {new Date(video.publishedDate).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.625rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="var(--text-muted)">
              <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
            </svg>
            <span className="label-medium" style={{ color: 'var(--text-secondary)' }}>
              {Intl.NumberFormat('en', { notation: 'compact' }).format(video.viewCount)}
            </span>
          </div>
          {video.likeCount !== undefined && video.likeCount > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="var(--text-muted)">
                <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
              </svg>
              <span className="label-medium" style={{ color: 'var(--text-secondary)' }}>
                {Intl.NumberFormat('en', { notation: 'compact' }).format(video.likeCount)}
              </span>
            </div>
          )}
          {video.commentCount !== undefined && video.commentCount > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="var(--text-muted)">
                <path d="M21.99 4c0-1.1-.89-2-1.99-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18z" />
              </svg>
              <span className="label-medium" style={{ color: 'var(--text-secondary)' }}>
                {Intl.NumberFormat('en', { notation: 'compact' }).format(video.commentCount)}
              </span>
            </div>
          )}
        </div>

        {/* Engagement Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="label-small" style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
            {engagementPct.toFixed(1)}%
          </span>
          <div className="engagement-bar" style={{ flex: 1 }}>
            <div
              className={`engagement-bar-fill ${getEngagementClass()}`}
              style={{ width: `${Math.min(engagementPct * 5, 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}