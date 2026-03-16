"use client";

import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { Loader2, AlertCircle } from "lucide-react";

const API_BASE = "http://localhost:8080";

interface HlsLevel {
  height: number;
  bitrate: number;
}

interface VideoPlayerProps {
  lessonId: string;
}

export function VideoPlayer({ lessonId }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [levels, setLevels] = useState<HlsLevel[]>([]);
  const [currentLevel, setCurrentLevel] = useState(-1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const streamUrl = `${API_BASE}/v1/stream/${lessonId}/master.m3u8`;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setIsLoading(true);
    setError(null);

    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true, startLevel: -1 });
      hlsRef.current = hls;

      hls.loadSource(streamUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
        setLevels(data.levels.map((l) => ({ height: l.height, bitrate: l.bitrate })));
        setIsLoading(false);
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
        setCurrentLevel(data.level);
      });

      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          setError("Playback error — try refreshing");
          setIsLoading(false);
        }
      });

      return () => {
        hls.destroy();
        hlsRef.current = null;
      };
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      // Safari: native HLS support
      video.src = streamUrl;
      video.addEventListener("loadedmetadata", () => setIsLoading(false));
      video.addEventListener("error", () => {
        setError("Playback error");
        setIsLoading(false);
      });
    } else {
      setError("HLS is not supported in this browser");
      setIsLoading(false);
    }
  }, [streamUrl]);

  function setQuality(levelIndex: number) {
    if (hlsRef.current) {
      hlsRef.current.currentLevel = levelIndex;
      setCurrentLevel(levelIndex);
    }
  }

  return (
    <div className="relative bg-black rounded-lg overflow-hidden w-full aspect-video">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-900 z-10">
          <Loader2 className="h-7 w-7 animate-spin text-white/60" />
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-900 z-10 gap-2">
          <AlertCircle className="h-6 w-6 text-red-400" />
          <p className="text-white/70 text-sm">{error}</p>
        </div>
      )}

      <video
        ref={videoRef}
        controls
        className="w-full h-full"
        playsInline
      />

      {/* Quality selector */}
      {levels.length > 1 && !error && !isLoading && (
        <div className="absolute top-2 right-2 z-10">
          <select
            value={currentLevel}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="bg-black/70 text-white text-[11px] px-2 py-1 rounded border border-white/20 cursor-pointer hover:bg-black/90 transition-colors"
          >
            <option value={-1}>Auto</option>
            {levels.map((level, i) => (
              <option key={i} value={i}>
                {level.height}p
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
