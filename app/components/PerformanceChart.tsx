'use client'

import { useRef, useEffect, useState } from 'react'
import { Video } from '@/lib/types'

interface PerformanceChartProps {
  videos: Video[]
  sortBy: 'views' | 'likes' | 'comments' | 'date'
}

export default function PerformanceChart({ videos, sortBy }: PerformanceChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [, setRedraw] = useState(0)

  const getMetricValue = (video: Video): number => {
    switch (sortBy) {
      case 'views': return video.viewCount
      case 'likes': return video.likeCount || 0
      case 'comments': return video.commentCount || 0
      case 'date': return new Date(video.publishedDate).getTime()
      default: return video.viewCount
    }
  }

  const getMetricLabel = (): string => {
    switch (sortBy) {
      case 'views': return 'Views'
      case 'likes': return 'Likes'
      case 'comments': return 'Comments'
      case 'date': return 'Date'
      default: return 'Views'
    }
  }

  // Watch for theme changes to redraw the canvas
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setRedraw(n => n + 1)
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container || videos.length === 0) return

    const draw = () => {
      // Read CSS variables from the computed style
      const styles = getComputedStyle(document.documentElement)
      const chartLabel = styles.getPropertyValue('--chart-label').trim() || '#a1a1aa'
      const bar1Start = styles.getPropertyValue('--chart-bar-1-start').trim() || '#fafafa'
      const bar1End = styles.getPropertyValue('--chart-bar-1-end').trim() || '#a1a1aa'
      const bar2Start = styles.getPropertyValue('--chart-bar-2-start').trim() || '#71717a'
      const bar2End = styles.getPropertyValue('--chart-bar-2-end').trim() || '#52525b'
      const bar3Start = styles.getPropertyValue('--chart-bar-3-start').trim() || '#3f3f46'
      const bar3End = styles.getPropertyValue('--chart-bar-3-end').trim() || '#27272a'
      const valueOnBar = styles.getPropertyValue('--chart-value-on-bar').trim() || '#09090b'
      const valueOffBar = styles.getPropertyValue('--chart-value-off-bar').trim() || '#a1a1aa'
      const valueOnBarRest = styles.getPropertyValue('--chart-value-on-bar-rest').trim() || '#fafafa'

      const dpr = window.devicePixelRatio || 1
      const rect = container.getBoundingClientRect()
      const width = rect.width
      const topVideos = videos.slice(0, 10)
      const barHeight = 28
      const gap = 6
      const labelWidth = Math.min(width * 0.35, 180)
      const chartLeft = labelWidth + 8
      const chartRight = width - 16
      const chartWidth = chartRight - chartLeft
      const height = topVideos.length * (barHeight + gap) + 24

      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      const ctx = canvas.getContext('2d')!
      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, width, height)

      if (sortBy === 'date') {
        const now = Date.now()
        const maxAge = Math.max(...topVideos.map(v => now - new Date(v.publishedDate).getTime()))

        topVideos.forEach((video, i) => {
          const y = i * (barHeight + gap) + 4
          const age = now - new Date(video.publishedDate).getTime()
          const barW = maxAge > 0 ? ((maxAge - age) / maxAge) * chartWidth : chartWidth

          ctx.fillStyle = chartLabel
          ctx.font = '11px "Inter", system-ui'
          ctx.textAlign = 'right'
          ctx.textBaseline = 'middle'
          const title = video.title.length > 22 ? video.title.slice(0, 22) + '…' : video.title
          ctx.fillText(title, labelWidth, y + barHeight / 2)

          const gradient = ctx.createLinearGradient(chartLeft, 0, chartLeft + barW, 0)
          gradient.addColorStop(0, '#3b82f6')
          gradient.addColorStop(1, '#60a5fa')
          ctx.fillStyle = gradient
          ctx.beginPath()
          ctx.roundRect(chartLeft, y, Math.max(barW, 4), barHeight, 3)
          ctx.fill()

          ctx.fillStyle = barW > 60 ? '#ffffff' : valueOffBar
          ctx.font = '600 10px "Inter", system-ui'
          ctx.textAlign = barW > 60 ? 'right' : 'left'
          const dateStr = new Date(video.publishedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
          ctx.fillText(dateStr, barW > 60 ? chartLeft + barW - 8 : chartLeft + barW + 6, y + barHeight / 2)
        })
      } else {
        const maxVal = Math.max(...topVideos.map(getMetricValue))

        topVideos.forEach((video, i) => {
          const y = i * (barHeight + gap) + 4
          const val = getMetricValue(video)
          const barW = maxVal > 0 ? (val / maxVal) * chartWidth : 0

          ctx.fillStyle = chartLabel
          ctx.font = '11px "Inter", system-ui'
          ctx.textAlign = 'right'
          ctx.textBaseline = 'middle'
          const title = video.title.length > 22 ? video.title.slice(0, 22) + '…' : video.title
          ctx.fillText(title, labelWidth, y + barHeight / 2)

          const gradient = ctx.createLinearGradient(chartLeft, 0, chartLeft + barW, 0)
          if (i === 0) {
            gradient.addColorStop(0, bar1Start)
            gradient.addColorStop(1, bar1End)
          } else if (i <= 2) {
            gradient.addColorStop(0, bar2Start)
            gradient.addColorStop(1, bar2End)
          } else {
            gradient.addColorStop(0, bar3Start)
            gradient.addColorStop(1, bar3End)
          }
          ctx.fillStyle = gradient
          ctx.beginPath()
          ctx.roundRect(chartLeft, y, Math.max(barW, 4), barHeight, 3)
          ctx.fill()

          const formatted = Intl.NumberFormat('en', { notation: 'compact' }).format(val)
          ctx.fillStyle = barW > 50 ? (i === 0 ? valueOnBar : valueOnBarRest) : valueOffBar
          ctx.font = '600 10px "Inter", system-ui'
          ctx.textAlign = barW > 50 ? 'right' : 'left'
          ctx.fillText(formatted, barW > 50 ? chartLeft + barW - 8 : chartLeft + barW + 6, y + barHeight / 2)
        })
      }
    }

    draw()

    const observer = new ResizeObserver(draw)
    observer.observe(container)
    return () => observer.disconnect()
  }, [videos, sortBy])

  if (videos.length === 0) return null

  return (
    <div
      className="card animate-fade-in"
      style={{ padding: '1.25rem', marginBottom: '1.5rem' }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '0.75rem',
        }}
      >
        <h3 className="title-medium" style={{ color: 'var(--text)' }}>
          Top 10 — {getMetricLabel()}
        </h3>
        <span className="label-small" style={{ color: 'var(--text-muted)' }}>
          Performance
        </span>
      </div>
      <div ref={containerRef} style={{ width: '100%', overflow: 'hidden' }}>
        <canvas ref={canvasRef} />
      </div>
    </div>
  )
}
