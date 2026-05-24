"use client"

import { useState } from "react"
import { Play, ExternalLink } from "lucide-react"

const DEFAULT_VIDEOS = [
  {
    id: 1,
    title: "Canon RF 24-70mm F2.8L IS USM - Full Review",
    channel: "DPReview",
    youtubeId: "dQw4w9WgXcQ",
    thumbnail: "https://images.unsplash.com/photo-1606986628192-e0ec4e6a1319?w=640&h=360&fit=crop",
    duration: "12:34",
    views: "1.2M views",
  },
  {
    id: 2,
    title: "Is This The Best Standard Zoom? RF 24-70 F2.8L",
    channel: "Tony & Chelsea Northrup",
    youtubeId: "dQw4w9WgXcQ",
    thumbnail: "https://images.unsplash.com/photo-1617005082133-548c4dd27f35?w=640&h=360&fit=crop",
    duration: "18:45",
    views: "845K views",
  },
  {
    id: 3,
    title: "Wedding Photography with the Canon RF 24-70 F2.8",
    channel: "Taylor Jackson",
    youtubeId: "dQw4w9WgXcQ",
    thumbnail: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=640&h=360&fit=crop",
    duration: "15:20",
    views: "620K views",
  },
]

export type VideoReviewItem = {
  id: string | number
  title: string
  channel: string
  youtubeId: string
  thumbnail: string
  duration: string
  views: string
}

export type VideoReviewProps = {
  title?: string
  subtitle?: string
  /**
   * When `undefined`, built-in demo clips are shown.
   * When an array (possibly empty), that list is used as-is (PDP test API / v2 PDP).
   */
  videos?: VideoReviewItem[]
}

export function VideoReview(props: VideoReviewProps = {}) {
  const {
    title = "Video Reviews",
    subtitle = "Watch expert reviews and hands-on videos of this lens",
    videos: videosProp,
  } = props
  const useDefaultVideos = videosProp === undefined
  const videos = useDefaultVideos ? DEFAULT_VIDEOS : videosProp
  const [playingId, setPlayingId] = useState<string | number | null>(null)

  return (
    <section className="mt-12">
      <h2 className="mb-2 text-xl font-bold text-foreground">{title}</h2>
      <p className="mb-6 text-sm text-muted-foreground">{subtitle}</p>

      {videos.length === 0 ? (
        <p className="text-sm text-muted-foreground">No video reviews in the product payload.</p>
      ) : (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {videos.map((video) => (
          <div
            key={video.id}
            className="group overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:shadow-lg"
          >
            {/* Thumbnail / Player */}
            <div className="relative aspect-video overflow-hidden bg-black">
              {playingId === video.id ? (
                <iframe
                  src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1`}
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              ) : (
                <>
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    crossOrigin="anonymous"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30 transition-all duration-300 group-hover:bg-black/40">
                    <button
                      onClick={() => setPlayingId(video.id)}
                      className="flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-white shadow-xl transition-transform duration-300 group-hover:scale-110"
                    >
                      <Play className="ml-1 h-6 w-6 fill-current" />
                    </button>
                  </div>
                  <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-0.5 text-xs font-medium text-white">
                    {video.duration}
                  </span>
                </>
              )}
            </div>

            {/* Info */}
            <div className="p-4">
              <h3 className="mb-1 line-clamp-2 text-sm font-semibold text-foreground leading-relaxed">
                {video.title}
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{video.channel}</p>
                  <p className="text-xs text-muted-foreground">{video.views}</p>
                </div>
                <a
                  href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  YouTube <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
      )}
    </section>
  )
}
