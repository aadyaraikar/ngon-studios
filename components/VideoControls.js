'use client';

import { useEffect, useState } from 'react';

export default function VideoControls({
  videoRef,
  isMuted,
  onMutedChange,
  title,
  initialVolume = 0.5,
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isVolumeOpen, setIsVolumeOpen] = useState(false);
  const [volume, setVolume] = useState(initialVolume);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const syncPlayback = () => setIsPlaying(!video.paused);
    const syncVolume = () => {
      setVolume(video.volume);
      onMutedChange(video.muted);
    };
    const syncFullscreen = () => setIsFullscreen(document.fullscreenElement === video);

    video.volume = initialVolume;
    video.addEventListener('play', syncPlayback);
    video.addEventListener('pause', syncPlayback);
    video.addEventListener('volumechange', syncVolume);
    document.addEventListener('fullscreenchange', syncFullscreen);
    syncPlayback();
    syncVolume();
    syncFullscreen();

    return () => {
      video.removeEventListener('play', syncPlayback);
      video.removeEventListener('pause', syncPlayback);
      video.removeEventListener('volumechange', syncVolume);
      document.removeEventListener('fullscreenchange', syncFullscreen);
    };
  }, [videoRef, initialVolume, onMutedChange]);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().catch((error) => {
        if (error.name !== 'AbortError') {
          console.error(`Unable to play ${title}:`, error);
        }
      });
    } else {
      video.pause();
    }
  };

  const toggleVolumeControl = () => {
    setIsVolumeOpen((open) => !open);
  };

  const handleVolumeMouseLeave = () => {
    if (window.matchMedia('(hover: hover)').matches) {
      setIsVolumeOpen(false);
    }
  };

  const handleVolumeChange = (event) => {
    const video = videoRef.current;
    if (!video) return;

    const nextVolume = Number(event.currentTarget.value);
    video.volume = nextVolume;
    video.muted = nextVolume === 0;
    onMutedChange(video.muted);
    setVolume(nextVolume);
  };

  const toggleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;

    const fullscreenAction = document.fullscreenElement
      ? document.exitFullscreen()
      : video.requestFullscreen();

    fullscreenAction.catch((error) => {
      console.error(`Unable to change fullscreen for ${title}:`, error);
    });
  };

  return (
    <div
      className="absolute bottom-2 left-2 right-2 flex items-center justify-between sm:bottom-4"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="flex items-center gap-1 rounded-full bg-black/75 p-1 text-white shadow-lg backdrop-blur-sm">
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
          aria-pressed={isPlaying}
          className="no-glow flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white hover:text-black"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
            {isPlaying ? (
              <path d="M7 5h4v14H7zM15 5h4v14h-4z" />
            ) : (
              <path d="M7 4.5v15l12-7.5z" />
            )}
          </svg>
        </button>
        <div
          className="video-volume-control relative flex items-center"
          onMouseLeave={handleVolumeMouseLeave}
        >
          <button
            type="button"
            onClick={toggleVolumeControl}
            aria-label={isVolumeOpen ? `Hide ${title} volume control` : `Adjust ${title} volume`}
            aria-expanded={isVolumeOpen}
            className="no-glow flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white hover:text-black"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M11 5 6 9H3v6h3l5 4V5Z" />
              {isMuted || volume === 0 ? (
                <path d="m17 9 4 6m0-6-4 6" />
              ) : (
                <path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" />
              )}
            </svg>
          </button>
          <div className={`video-volume-slider ${isVolumeOpen ? 'flex' : 'hidden'} items-center px-1`}>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={handleVolumeChange}
              aria-label={`${title} volume`}
              aria-valuetext={`${Math.round(volume * 100)}%`}
              className="no-glow h-8 w-20 cursor-pointer accent-white sm:w-28"
            />
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={toggleFullscreen}
        aria-label={isFullscreen ? `Exit fullscreen for ${title}` : `Enter fullscreen for ${title}`}
        className="no-glow flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-white hover:text-black"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
          {isFullscreen ? (
            <path d="M8 3v5H3m13-5v5h5M8 21v-5H3m13 5v-5h5" />
          ) : (
            <path d="M8 3H3v5M16 3h5v5M8 21H3v-5M21 16v5h-5" />
          )}
        </svg>
      </button>
    </div>
  );
}
