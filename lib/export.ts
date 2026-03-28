import { Video } from './types'

/**
 * Export videos data as a CSV file download
 */
export function exportToCSV(videos: Video[], channelName: string): void {
  const headers = ['Rank', 'Title', 'Views', 'Likes', 'Comments', 'Published Date', 'Duration', 'YouTube URL']

  const rows = videos.map((video, index) => [
    index + 1,
    `"${video.title.replace(/"/g, '""')}"`,
    video.viewCount,
    video.likeCount || 0,
    video.commentCount || 0,
    new Date(video.publishedDate).toLocaleDateString('en-US'),
    video.duration,
    `https://youtube.com/watch?v=${video.id}`,
  ])

  const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${channelName.replace(/[^a-zA-Z0-9]/g, '_')}_videos.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
