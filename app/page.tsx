'use client'

import { useState, useRef, useMemo, useEffect, useCallback } from 'react'
import { Channel, Video } from '@/lib/types'
import { fetchChannelDetails, fetchChannelVideos, sortVideos } from '@/lib/youtube'
import { exportToCSV } from '@/lib/export'
import ChannelInput from './components/ChannelInput'
import ChannelOverviewCard from './components/ChannelOverviewCard'
import PerformanceChart from './components/PerformanceChart'
import VideoGrid from './components/VideoGrid'
import ThemeToggle from './components/ThemeToggle'
import InsightsDashboard from './components/InsightsDashboard'
import SearchHistory, { saveToHistory } from './components/SearchHistory'
import { ChannelSkeleton, InsightsSkeleton, ChartSkeleton, VideoGridSkeleton, ControlsSkeleton } from './components/Skeletons'
import { useToast } from './components/Toast'

type SortCriteria = 'views' | 'likes' | 'comments' | 'date'
type TimeRange = '7d' | '30d' | '90d' | 'all'
type ViewMode = 'grid' | 'list'

export default function Home() {
  const [channelUrl, setChannelUrl] = useState('')
  const [channel, setChannel] = useState<Channel | null>(null)
  const [allVideos, setAllVideos] = useState<Video[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingStage, setLoadingStage] = useState<'channel' | 'videos' | null>(null)
  const [sortBy, setSortBy] = useState<SortCriteria>('views')
  const [timeRange, setTimeRange] = useState<TimeRange>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const abortControllerRef = useRef<AbortController | null>(null)
  const { addToast } = useToast()

  const filteredVideos = useMemo(() => {
    let filtered = [...allVideos]
    if (timeRange !== 'all') {
      const now = Date.now()
      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90
      const cutoff = now - days * 24 * 60 * 60 * 1000
      filtered = filtered.filter(v => new Date(v.publishedDate).getTime() >= cutoff)
    }
    return sortVideos(filtered, sortBy)
  }, [allVideos, timeRange, sortBy])

  const handleAnalyze = async (url: string) => {
    if (abortControllerRef.current) abortControllerRef.current.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller

    setError(null)
    setLoading(true)
    setLoadingStage('channel')
    setChannel(null)
    setAllVideos([])

    try {
      const channelData = await fetchChannelDetails(url)
      if (controller.signal.aborted) return
      setChannel(channelData)
      setLoadingStage('videos')

      // Save to history
      saveToHistory(url, channelData.name, channelData.avatarUrl)

      const videosData = await fetchChannelVideos(url)
      if (controller.signal.aborted) return
      setAllVideos(videosData)
      addToast(`Found ${videosData.length} videos from ${channelData.name}`, 'success')
    } catch (err: any) {
      if (controller.signal.aborted) return
      setError(err.message || 'Something went wrong. Please try again.')
      addToast('Analysis failed. Please try again.', 'error')
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false)
        setLoadingStage(null)
      }
    }
  }

  const handleCancel = () => {
    if (abortControllerRef.current) abortControllerRef.current.abort()
    setLoading(false)
    setLoadingStage(null)
    setError(null)
  }

  const handleReset = () => {
    handleCancel()
    setChannelUrl('')
    setChannel(null)
    setAllVideos([])
    setSortBy('views')
    setTimeRange('all')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleExport = () => {
    if (filteredVideos.length > 0 && channel) {
      exportToCSV(filteredVideos, channel.name)
      addToast(`Exported ${filteredVideos.length} videos to CSV`, 'success')
    }
  }

  const handleHistorySelect = (url: string) => {
    setChannelUrl(url)
    handleAnalyze(url)
  }

  // Keyboard shortcut: Ctrl+K to focus search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        const input = document.getElementById('channelUrl') as HTMLInputElement
        if (input) {
          input.focus()
          input.select()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <main style={{ minHeight: '100vh' }}>
      {/* Header */}
      <header
        style={{
          borderBottom: '1px solid var(--border-subtle)',
          padding: '0.875rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: 'var(--header-bg)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
        }}
      >
        <div
          onClick={handleReset}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            cursor: 'pointer',
            userSelect: 'none',
          }}
        >
          <div
            style={{
              width: '1.75rem',
              height: '1.75rem',
              borderRadius: '0.375rem',
              background: 'var(--text)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="var(--bg)">
              <path d="M3 3v18h18V3H3zm4 14V7l10 5-10 5z" />
            </svg>
          </div>
          <div>
            <h1
              style={{
                fontSize: '1rem',
                fontWeight: 700,
                color: 'var(--text)',
                letterSpacing: '-0.025em',
                lineHeight: 1.2,
              }}
            >
              VidMetrics
            </h1>
          </div>
        </div>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ThemeToggle />
        </div>
      </header>

      <div style={{ maxWidth: '72rem', margin: '0 auto', padding: '2rem 1.25rem' }}>
        {/* Search */}
        <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <ChannelInput
            value={channelUrl}
            onChange={setChannelUrl}
            onSubmit={handleAnalyze}
            error={error}
            loading={loading}
            onCancel={handleCancel}
          />
        </div>

        {/* Search History (only when no results) */}
        {!loading && !channel && (
          <SearchHistory onSelect={handleHistorySelect} />
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="animate-fade-in">
            {/* Show channel skeleton or real channel */}
            {!channel && <ChannelSkeleton />}
            {channel && <ChannelOverviewCard channel={channel} />}

            {loadingStage === 'videos' && (
              <>
                <InsightsSkeleton />
                <ControlsSkeleton />
                <ChartSkeleton />
                <VideoGridSkeleton />
              </>
            )}

            {loadingStage === 'channel' && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '3rem 0',
                  gap: '1rem',
                }}
              >
                <div className="md-progress"></div>
                <p className="body-medium" style={{ color: 'var(--text-muted)' }}>
                  Fetching channel data…
                </p>
              </div>
            )}
          </div>
        )}

        {/* Results */}
        {!loading && channel && (
          <>
            <ChannelOverviewCard channel={channel} />

            {allVideos.length > 0 && (
              <>
                {/* Quick Insights */}
                <InsightsDashboard videos={allVideos} channelName={channel.name} />

                <div className="animate-fade-in" style={{ marginBottom: '2rem' }}>
                  {/* Sort & Filter */}
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.375rem',
                      alignItems: 'center',
                      marginBottom: '0.75rem',
                    }}
                  >
                    <span
                      className="label-small"
                      style={{ color: 'var(--text-muted)', marginRight: '0.25rem' }}
                    >
                      Sort
                    </span>
                    {(['views', 'likes', 'comments', 'date'] as const).map((criteria) => (
                      <button
                        key={criteria}
                        onClick={() => setSortBy(criteria)}
                        className={`chip ${sortBy === criteria ? 'chip-selected' : ''}`}
                      >
                        {criteria.charAt(0).toUpperCase() + criteria.slice(1)}
                      </button>
                    ))}

                    <span
                      style={{
                        width: '1px',
                        height: '1.25rem',
                        background: 'var(--border)',
                        margin: '0 0.375rem',
                      }}
                    />

                    <span
                      className="label-small"
                      style={{ color: 'var(--text-muted)', marginRight: '0.25rem' }}
                    >
                      Period
                    </span>
                    {([
                      { key: '7d' as TimeRange, label: '7d' },
                      { key: '30d' as TimeRange, label: '30d' },
                      { key: '90d' as TimeRange, label: '90d' },
                      { key: 'all' as TimeRange, label: 'All' },
                    ]).map(({ key, label }) => (
                      <button
                        key={key}
                        onClick={() => setTimeRange(key)}
                        className={`chip ${timeRange === key ? 'chip-selected' : ''}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* Export row + View Toggle */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span className="body-small" style={{ color: 'var(--text-muted)' }}>
                      {filteredVideos.length} of {allVideos.length} videos
                    </span>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      {/* View toggle */}
                      <div className="view-toggle-group">
                        <button
                          className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                          onClick={() => setViewMode('grid')}
                          title="Grid view"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z" />
                          </svg>
                        </button>
                        <button
                          className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                          onClick={() => setViewMode('list')}
                          title="List view"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M3 4h18v2H3V4zm0 7h18v2H3v-2zm0 7h18v2H3v-2z" />
                          </svg>
                        </button>
                      </div>

                      <button
                        className="btn-outlined"
                        onClick={handleExport}
                        style={{ padding: '0.375rem 0.875rem', fontSize: '0.8125rem' }}
                      >
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="7 10 12 15 17 10" />
                          <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        Export
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Chart */}
            {filteredVideos.length > 0 && (
              <PerformanceChart videos={filteredVideos} sortBy={sortBy} />
            )}

            {/* Grid */}
            {filteredVideos.length > 0 ? (
              <VideoGrid videos={filteredVideos} viewMode={viewMode} />
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                <p className="body-large" style={{ color: 'var(--text-muted)' }}>
                  No videos found for this period.
                </p>
              </div>
            )}
          </>
        )}

        {/* Empty State */}
        {!loading && !channel && !error && (
          <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
            <div
              style={{
                fontSize: '2.5rem',
                marginBottom: '1rem',
                opacity: 0.15,
              }}
            >
              📊
            </div>
            <p
              className="body-large"
              style={{
                color: 'var(--text-muted)',
                maxWidth: '22rem',
                margin: '0 auto',
                lineHeight: 1.6,
              }}
            >
              Paste a YouTube channel URL above to discover top-performing videos.
            </p>

            {/* Feature highlights */}
            <div className="feature-grid" style={{ marginTop: '2.5rem' }}>
              <div className="feature-item">
                <div className="feature-icon" style={{ background: 'rgba(59, 130, 246, 0.1)' }}>
                  📈
                </div>
                <span className="label-medium" style={{ color: 'var(--text-secondary)' }}>Quick Insights</span>
                <span className="body-small" style={{ color: 'var(--text-muted)', textAlign: 'center' }}>
                  Engagement rate, trends & upload frequency
                </span>
              </div>
              <div className="feature-item">
                <div className="feature-icon" style={{ background: 'rgba(34, 197, 94, 0.1)' }}>
                  🏆
                </div>
                <span className="label-medium" style={{ color: 'var(--text-secondary)' }}>Top Performers</span>
                <span className="body-small" style={{ color: 'var(--text-muted)', textAlign: 'center' }}>
                  Identify the best performing content
                </span>
              </div>
              <div className="feature-item">
                <div className="feature-icon" style={{ background: 'rgba(245, 158, 11, 0.1)' }}>
                  📊
                </div>
                <span className="label-medium" style={{ color: 'var(--text-secondary)' }}>Visual Charts</span>
                <span className="body-small" style={{ color: 'var(--text-muted)', textAlign: 'center' }}>
                  Performance charts for quick analysis
                </span>
              </div>
              <div className="feature-item">
                <div className="feature-icon" style={{ background: 'rgba(168, 85, 247, 0.1)' }}>
                  📋
                </div>
                <span className="label-medium" style={{ color: 'var(--text-secondary)' }}>CSV Export</span>
                <span className="body-small" style={{ color: 'var(--text-muted)', textAlign: 'center' }}>
                  Download data for further analysis
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
