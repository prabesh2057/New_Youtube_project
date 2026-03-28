export interface Channel {
  id: string
  name: string
  subscribers: number
  videoCount: number
  description: string
  bannerUrl: string
  avatarUrl: string
}

export interface Video {
  id: string
  title: string
  thumbnail: string
  viewCount: number
  likeCount?: number
  commentCount?: number
  publishedDate: string
  duration: string
}

export interface VideoStats {
  viewCount: number
  likeCount: number
  commentCount: number
}