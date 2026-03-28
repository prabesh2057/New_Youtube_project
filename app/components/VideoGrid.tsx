'use client'

import { useState } from 'react'
import { Video } from '@/lib/types'
import VideoCard from './VideoCard'
import VideoDetailModal from './VideoDetailModal'

interface VideoGridProps {
  videos: Video[]
  viewMode: 'grid' | 'list'
}

export default function VideoGrid({ videos, viewMode }: VideoGridProps) {
  const [selectedVideo, setSelectedVideo] = useState<{ video: Video; rank: number } | null>(null)

  const avgEngagement = videos.length > 0
    ? videos.reduce((sum, v) => {
        const eng = v.viewCount > 0 ? ((v.likeCount || 0) + (v.commentCount || 0)) / v.viewCount : 0
        return sum + eng
      }, 0) / videos.length
    : 0

  if (videos.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
        <p className="body-large" style={{ color: 'var(--text-muted)' }}>No videos found</p>
      </div>
    )
  }

  if (viewMode === 'list') {
    return (
      <>
        <div className="stagger-children">
          {videos.map((video, index) => (
            <div
              key={video.id}
              className="video-list-item"
              onClick={() => setSelectedVideo({ video, rank: index + 1 })}
            >
              {/* Rank */}
              <span
                className="label-medium"
                style={{
                  color: index < 3 ? 'var(--text)' : 'var(--text-muted)',
                  fontWeight: index < 3 ? 700 : 500,
                  width: '1.5rem',
                  textAlign: 'center',
                  flexShrink: 0,
                }}
              >
                {index + 1}
              </span>

              {/* Thumbnail */}
              <img
                src={video.thumbnail}
                alt=""
                style={{
                  width: '6rem',
                  height: '3.375rem',
                  objectFit: 'cover',
                  borderRadius: '0.375rem',
                  flexShrink: 0,
                }}
              />

              {/* Title & Date */}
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
                  {video.title}
                </div>
                <div className="label-small" style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  {new Date(video.publishedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  {' · '}
                  {video.duration}
                </div>
              </div>

              {/* Stats */}
              <div style={{ display: 'flex', gap: '1.25rem', flexShrink: 0 }}>
                <div style={{ textAlign: 'right' }}>
                  <div className="label-medium" style={{ color: 'var(--text)' }}>
                    {Intl.NumberFormat('en', { notation: 'compact' }).format(video.viewCount)}
                  </div>
                  <div className="label-small" style={{ color: 'var(--text-muted)', marginTop: '0.125rem' }}>views</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="label-medium" style={{ color: 'var(--text)' }}>
                    {Intl.NumberFormat('en', { notation: 'compact' }).format(video.likeCount || 0)}
                  </div>
                  <div className="label-small" style={{ color: 'var(--text-muted)', marginTop: '0.125rem' }}>likes</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="label-medium" style={{ color: 'var(--text)' }}>
                    {Intl.NumberFormat('en', { notation: 'compact' }).format(video.commentCount || 0)}
                  </div>
                  <div className="label-small" style={{ color: 'var(--text-muted)', marginTop: '0.125rem' }}>comments</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {selectedVideo && (
          <VideoDetailModal
            video={selectedVideo.video}
            rank={selectedVideo.rank}
            onClose={() => setSelectedVideo(null)}
          />
        )}
      </>
    )
  }

  return (
    <>
      <div
        className="stagger-children"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1rem',
        }}
      >
        {videos.map((video, index) => (
          <VideoCard
            key={video.id}
            video={video}
            rank={index + 1}
            avgEngagement={avgEngagement}
            onClick={() => setSelectedVideo({ video, rank: index + 1 })}
          />
        ))}
      </div>

      {selectedVideo && (
        <VideoDetailModal
          video={selectedVideo.video}
          rank={selectedVideo.rank}
          onClose={() => setSelectedVideo(null)}
        />
      )}
    </>
  )
}