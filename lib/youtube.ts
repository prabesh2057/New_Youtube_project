import { Channel, Video } from './types';

const API_KEY = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY;

/**
 * Extracts channel ID from various YouTube URL formats
 */
export function extractChannelId(url: string): string {
  // youtube.com/channel/UC... format
  const channelMatch = url.match(/\/channel\/([^?&/]+)/);
  if (channelMatch) return channelMatch[1];

  // youtube.com/@handle format
  const handleMatch = url.match(/@([^?&/]+)/);
  if (handleMatch) return handleMatch[1];

  // youtube.com/c/Name format
  const customMatch = url.match(/\/c\/([^?&/]+)/);
  if (customMatch) return customMatch[1];

  return url;
}

/**
 * Fetches channel metadata and statistics
 */
export async function fetchChannelDetails(query: string): Promise<Channel> {
  const channelId = extractChannelId(query);

  // Try search by ID first, then by forHandle
  let response = await fetch(
    `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${channelId}&key=${API_KEY}`
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`YouTube API error: ${response.status} ${errorText}`);
  }

  let data = await response.json();

  // If no results by ID, try by forHandle (for @handle URLs)
  if (!data.items?.length) {
    response = await fetch(
      `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&forHandle=${channelId}&key=${API_KEY}`
    );
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`YouTube API error: ${response.status} ${errorText}`);
    }
    data = await response.json();
  }

  const channel = data.items?.[0];

  if (!channel) {
    throw new Error('Channel not found. Please verify the URL is correct.');
  }

  return {
    id: channel.id,
    name: channel.snippet.title,
    subscribers: Number(channel.statistics.subscriberCount) || 0,
    videoCount: Number(channel.statistics.videoCount) || 0,
    description: channel.snippet.description,
    bannerUrl: channel.snippet.thumbnails?.high?.url ||
                channel.snippet.thumbnails?.medium?.url || '',
    avatarUrl: channel.snippet.thumbnails?.default?.url || '',
  };
}

/**
 * Fetches recent videos from a channel with pagination
 * YouTube Search API returns max 50 per page, so we paginate to get more
 */
export async function fetchChannelVideos(query: string, maxTotal = 100): Promise<Video[]> {
  const channelDetails = await fetchChannelDetails(query);
  const channelId = channelDetails.id;

  let allItems: any[] = [];
  let nextPageToken: string | undefined = undefined;
  const perPage = 50; // YouTube API max per request

  // Paginate through search results
  while (allItems.length < maxTotal) {
    const pageParam: string = nextPageToken ? `&pageToken=${nextPageToken}` : '';
    const response: Response = await fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&order=date&type=video&maxResults=${perPage}${pageParam}&key=${API_KEY}`
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`YouTube API error: ${response.status} ${errorText}`);
    }

    const data: any = await response.json();
    if (!data.items?.length) break;

    allItems = allItems.concat(data.items);
    nextPageToken = data.nextPageToken;

    // Stop if no more pages
    if (!nextPageToken) break;
  }

  if (allItems.length === 0) return [];

  // Get all video IDs
  const videoIds = allItems.map((item: any) => item.id?.videoId).filter(Boolean);

  // YouTube Videos API also has a 50 ID limit, so batch those too
  const statsMap: Record<string, any> = {};
  for (let i = 0; i < videoIds.length; i += 50) {
    const batch = videoIds.slice(i, i + 50).join(',');
    const statsResponse = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=statistics,contentDetails&id=${batch}&key=${API_KEY}`
    );
    const statsData = await statsResponse.json();
    statsData.items?.forEach((item: any) => {
      statsMap[item.id] = {
        viewCount: Number(item.statistics?.viewCount) || 0,
        likeCount: Number(item.statistics?.likeCount) || 0,
        commentCount: Number(item.statistics?.commentCount) || 0,
        duration: formatDuration(item.contentDetails?.duration || 'PT0S'),
      };
    });
  }

  return allItems
    .filter((item: any) => item.id?.videoId)
    .map((item: any) => {
      const stats = statsMap[item.id.videoId] || {};
      return {
        id: item.id.videoId,
        title: item.snippet.title,
        thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.medium?.url || '',
        viewCount: stats.viewCount || 0,
        likeCount: stats.likeCount || 0,
        commentCount: stats.commentCount || 0,
        publishedDate: item.snippet.publishedAt,
        duration: stats.duration || 'N/A',
      };
    });
}

/**
 * Converts ISO 8601 duration to human readable format
 */
export function formatDuration(isoDuration: string): string {
  const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 'Live';

  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);

  let formatted = '';
  if (hours > 0) formatted += `${hours}h `;
  if (minutes > 0) formatted += `${minutes}m `;
  if (seconds > 0) formatted += `${seconds}s`;

  return formatted.trim() || 'Live';
}

/**
 * Sorts videos based on criteria
 */
export function sortVideos(videos: Video[], criteria: 'views' | 'likes' | 'comments' | 'date'): Video[] {
  const sorted = [...videos];
  switch (criteria) {
    case 'views':
      return sorted.sort((a, b) => b.viewCount - a.viewCount);
    case 'likes':
      return sorted.sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0));
    case 'comments':
      return sorted.sort((a, b) => (b.commentCount || 0) - (a.commentCount || 0));
    case 'date':
      return sorted.sort((a, b) => new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime());
    default:
      return sorted;
  }
}