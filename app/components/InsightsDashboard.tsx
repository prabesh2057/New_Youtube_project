'use client'

import { useMemo } from 'react'
import { Video } from '@/lib/types'

interface InsightsDashboardProps {
  videos: Video[]
  channelName: string
}

export default function InsightsDashboard({ videos, channelName }: InsightsDashboardProps) {
  const insights = useMemo(() => {
    if (videos.length === 0) return null

    const totalViews = videos.reduce((s, v) => s + v.viewCount, 0)
    const totalLikes = videos.reduce((s, v) => s + (v.likeCount || 0), 0)
    const totalComments = videos.reduce((s, v) => s + (v.commentCount || 0), 0)
    const avgViews = Math.round(totalViews / videos.length)
    const avgLikes = Math.round(totalLikes / videos.length)
    const avgComments = Math.round(totalComments / videos.length)

    // Engagement rate
    const engagementRate = totalViews > 0
      ? ((totalLikes + totalComments) / totalViews) * 100
      : 0

    // Upload frequency
    const dates = videos.map(v => new Date(v.publishedDate).getTime()).sort((a, b) => a - b)
    let avgDaysBetween = 0
    if (dates.length > 1) {
      const diffs: number[] = []
      for (let i = 1; i < dates.length; i++) {
        diffs.push((dates[i] - dates[i - 1]) / (1000 * 60 * 60 * 24))
      }
      avgDaysBetween = Math.round(diffs.reduce((s, d) => s + d, 0) / diffs.length)
    }

    // Best performing video
    const bestVideo = [...videos].sort((a, b) => b.viewCount - a.viewCount)[0]

    // Best day to post (day with highest avg views)
    const dayMap: Record<number, { total: number; count: number }> = {}
    videos.forEach(v => {
      const day = new Date(v.publishedDate).getDay()
      if (!dayMap[day]) dayMap[day] = { total: 0, count: 0 }
      dayMap[day].total += v.viewCount
      dayMap[day].count += 1
    })

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    let bestDay = 'N/A'
    let bestDayAvg = 0
    Object.entries(dayMap).forEach(([dayIdx, data]) => {
      const avg = data.total / data.count
      if (avg > bestDayAvg) {
        bestDayAvg = avg
        bestDay = dayNames[Number(dayIdx)]
      }
    })

    // Views trend (compare first half vs second half)
    const midIdx = Math.floor(videos.length / 2)
    const sortedByDate = [...videos].sort(
      (a, b) => new Date(a.publishedDate).getTime() - new Date(b.publishedDate).getTime()
    )
    const olderHalf = sortedByDate.slice(0, midIdx)
    const newerHalf = sortedByDate.slice(midIdx)
    const olderAvg = olderHalf.length > 0
      ? olderHalf.reduce((s, v) => s + v.viewCount, 0) / olderHalf.length
      : 0
    const newerAvg = newerHalf.length > 0
      ? newerHalf.reduce((s, v) => s + v.viewCount, 0) / newerHalf.length
      : 0
    const viewsTrend = olderAvg > 0
      ? Math.round(((newerAvg - olderAvg) / olderAvg) * 100)
      : 0

    return {
      totalViews,
      avgViews,
      avgLikes,
      avgComments,
      engagementRate,
      avgDaysBetween,
      bestVideo,
      bestDay,
      viewsTrend,
    }
  }, [videos])

  if (!insights) return null

  const fmt = (n: number) => Intl.NumberFormat('en', { notation: 'compact' }).format(n)

  const getFrequencyLabel = (days: number) => {
    if (days <= 1) return 'Daily'
    if (days <= 3) return 'Every few days'
    if (days <= 7) return 'Weekly'
    if (days <= 14) return 'Bi-weekly'
    if (days <= 30) return 'Monthly'
    return `Every ${days}d`
  }

  return (
    <div className="animate-fade-in" style={{ marginBottom: '1.5rem' }}>
      <h3 className="title-medium" style={{ color: 'var(--text)', marginBottom: '0.75rem' }}>
        Quick Insights
      </h3>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '0.75rem',
        }}
      >
        {/* Average Views */}
        <div className="insight-card blue">
          <div className="insight-icon blue">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
            </svg>
          </div>
          <div className="title-large" style={{ color: 'var(--text)', marginBottom: '0.125rem' }}>
            {fmt(insights.avgViews)}
          </div>
          <div className="label-small" style={{ color: 'var(--text-muted)' }}>
            Avg. Views per Video
          </div>
        </div>

        {/* Engagement Rate */}
        <div className="insight-card green">
          <div className="insight-icon green">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z" />
            </svg>
          </div>
          <div className="title-large" style={{ color: 'var(--text)', marginBottom: '0.125rem' }}>
            {insights.engagementRate.toFixed(2)}%
          </div>
          <div className="label-small" style={{ color: 'var(--text-muted)' }}>
            Engagement Rate
          </div>
        </div>

        {/* Upload Frequency */}
        <div className="insight-card amber">
          <div className="insight-icon amber">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM9 14H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2z" />
            </svg>
          </div>
          <div className="title-large" style={{ color: 'var(--text)', marginBottom: '0.125rem' }}>
            {getFrequencyLabel(insights.avgDaysBetween)}
          </div>
          <div className="label-small" style={{ color: 'var(--text-muted)' }}>
            Upload Frequency
          </div>
        </div>

        {/* Best Day */}
        <div className="insight-card purple">
          <div className="insight-icon purple">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
            </svg>
          </div>
          <div className="title-large" style={{ color: 'var(--text)', marginBottom: '0.125rem' }}>
            {insights.bestDay}
          </div>
          <div className="label-small" style={{ color: 'var(--text-muted)' }}>
            Best Day to Post
          </div>
        </div>

        {/* Views Trend */}
        <div className="insight-card cyan">
          <div className="insight-icon cyan">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3.5 18.49l6-6.01 4 4L22 6.92l-1.41-1.41-7.09 7.97-4-4L2 16.99z" />
            </svg>
          </div>
          <div
            className="title-large"
            style={{
              color: insights.viewsTrend >= 0 ? 'var(--green)' : 'var(--red)',
              marginBottom: '0.125rem',
            }}
          >
            {insights.viewsTrend >= 0 ? '+' : ''}{insights.viewsTrend}%
          </div>
          <div className="label-small" style={{ color: 'var(--text-muted)' }}>
            Views Trend (Recent)
          </div>
        </div>

        {/* Avg Engagement */}
        <div className="insight-card teal">
          <div className="insight-icon teal">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
            </svg>
          </div>
          <div className="title-large" style={{ color: 'var(--text)', marginBottom: '0.125rem' }}>
            {fmt(insights.avgLikes)} / {fmt(insights.avgComments)}
          </div>
          <div className="label-small" style={{ color: 'var(--text-muted)' }}>
            Avg. Likes / Comments
          </div>
        </div>
      </div>
    </div>
  )
}
