# VidMetrics

YouTube competitor analysis tool. Paste a channel URL and instantly see which videos are performing best.

## Features

- **Channel Analysis** — Paste any YouTube channel URL to fetch video data
- **Quick Insights** — Engagement rate, upload frequency, best day to post, views trend
- **Performance Chart** — Top 10 videos visualized in a bar chart
- **Sort & Filter** — By views, likes, comments, date · Period: 7d, 30d, 90d, all
- **Grid / List View** — Switch between card grid and compact table
- **Video Detail Modal** — Click any video for full stats and engagement breakdown
- **CSV Export** — Download analysis data for further use
- **Search History** — Recently analyzed channels saved for quick access
- **Dark / Light Theme** — Toggle with theme persisted across sessions

## Tech Stack

- **Framework:** Next.js 14 (React 18)
- **Styling:** Tailwind CSS + custom CSS design system
- **Data:** YouTube Data API v3
- **Language:** TypeScript

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env.local` with your YouTube API key:
   ```
   NEXT_PUBLIC_YOUTUBE_API_KEY=your_api_key_here
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000)

## Deploy to Vercel

1. Push the repo to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add the `NEXT_PUBLIC_YOUTUBE_API_KEY` environment variable
4. Deploy

## Project Structure

```
├── app/
│   ├── components/
│   │   ├── ChannelInput.tsx        # URL input form
│   │   ├── ChannelOverviewCard.tsx  # Channel stats with animated counters
│   │   ├── InsightsDashboard.tsx    # Quick insights grid
│   │   ├── PerformanceChart.tsx     # Canvas-based bar chart
│   │   ├── SearchHistory.tsx        # Recent searches (localStorage)
│   │   ├── Skeletons.tsx            # Loading skeleton states
│   │   ├── ThemeToggle.tsx          # Dark/light switch
│   │   ├── Toast.tsx                # Toast notification system
│   │   ├── VideoCard.tsx            # Video card with engagement bar
│   │   ├── VideoDetailModal.tsx     # Full video detail modal
│   │   └── VideoGrid.tsx            # Grid/list video layout
│   ├── globals.css                  # Design tokens & component styles
│   ├── layout.tsx                   # Root layout
│   └── page.tsx                     # Main page
├── lib/
│   ├── export.ts                    # CSV export utility
│   ├── types.ts                     # TypeScript interfaces
│   └── youtube.ts                   # YouTube API helpers
├── next.config.js
├── package.json
├── tailwind.config.js
└── tsconfig.json
```

## License

MIT
