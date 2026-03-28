'use client'

import { Channel } from '@/lib/types'
import { useEffect, useState, useRef } from 'react'

interface ChannelOverviewProps {
  channel: Channel
}

function AnimatedNumber({ target, duration = 800 }: { target: number; duration?: number }) {
  const [value, setValue] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (hasAnimated.current) return
    hasAnimated.current = true

    const startTime = performance.now()
    const animate = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(eased * target))
      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }
    requestAnimationFrame(animate)
  }, [target, duration])

  return (
    <div ref={ref}>
      {new Intl.NumberFormat('en', { notation: 'compact' }).format(value)}
    </div>
  )
}

export default function ChannelOverviewCard({ channel }: ChannelOverviewProps) {
  const [showFullDesc, setShowFullDesc] = useState(false)

  return (
    <div
      className="card animate-fade-in"
      style={{ padding: '1.5rem', marginBottom: '2rem' }}
    >
      <div
        style={{
          display: 'flex',
          gap: '1.25rem',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
        }}
      >
        {/* Avatar */}
        {channel.avatarUrl && (
          <img
            src={channel.avatarUrl}
            alt={channel.name}
            style={{
              width: '4rem',
              height: '4rem',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '2px solid var(--border)',
            }}
          />
        )}

        {/* Info */}
        <div style={{ flex: 1, minWidth: '200px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <h2
              className="headline-medium"
              style={{ color: 'var(--text)' }}
            >
              {channel.name}
            </h2>
            <a
              href={`https://youtube.com/channel/${channel.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-icon"
              onClick={(e) => e.stopPropagation()}
              title="Open channel on YouTube"
              style={{ width: '1.5rem', height: '1.5rem' }}
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </a>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '0.75rem',
              flexWrap: 'wrap',
              marginBottom: '0.75rem',
            }}
          >
            <div
              className="card-elevated"
              style={{ padding: '0.5rem 1rem', textAlign: 'center' }}
            >
              <div className="title-medium" style={{ color: 'var(--text)' }}>
                <AnimatedNumber target={channel.subscribers} />
              </div>
              <div
                className="label-small"
                style={{ color: 'var(--text-muted)' }}
              >
                Subscribers
              </div>
            </div>
            <div
              className="card-elevated"
              style={{ padding: '0.5rem 1rem', textAlign: 'center' }}
            >
              <div className="title-medium" style={{ color: 'var(--text)' }}>
                <AnimatedNumber target={channel.videoCount} />
              </div>
              <div
                className="label-small"
                style={{ color: 'var(--text-muted)' }}
              >
                Videos
              </div>
            </div>
          </div>

          {channel.description && (
            <div>
              <p
                className="body-medium"
                style={{
                  color: 'var(--text-muted)',
                  maxWidth: '600px',
                  lineHeight: 1.6,
                }}
              >
                {showFullDesc ? channel.description : channel.description.slice(0, 160)}
                {channel.description.length > 160 && !showFullDesc ? '…' : ''}
              </p>
              {channel.description.length > 160 && (
                <button
                  className="btn-text"
                  style={{ fontSize: '0.75rem', padding: '0.25rem 0', marginTop: '0.25rem' }}
                  onClick={() => setShowFullDesc(!showFullDesc)}
                >
                  {showFullDesc ? 'Show less' : 'Show more'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}