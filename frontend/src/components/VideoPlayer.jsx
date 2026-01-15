import React, { useState, useEffect, useRef, useCallback } from 'react';
import { getVideo, deleteVideo } from '../api/client';

export default function VideoPlayer({ videoId, onClose, onDeleted }) {
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [videoError, setVideoError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const videoRef = useRef(null);

  // Set initial volume when component mounts
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = 1;
      videoRef.current.muted = false;
    }
  }, [video]);

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        const response = await getVideo(videoId);
        setVideo(response.video);
      } catch (err) {
        setError(err.message || 'Failed to load video');
      } finally {
        setLoading(false);
      }
    };

    fetchVideo();
  }, [videoId]);

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  // Video event handlers - only show buffering when truly stalled
  const handleStalled = useCallback(() => {
    // Only show buffering if video is trying to play but has no data
    if (videoRef.current && !videoRef.current.paused && videoRef.current.readyState < 3) {
      setIsBuffering(true);
    }
  }, []);

  const handleCanPlay = useCallback(() => {
    setIsBuffering(false);
    setVideoError(null);
    // Ensure audio is unmuted when video can play
    if (videoRef.current) {
      videoRef.current.muted = false;
    }
  }, []);

  const handlePlaying = useCallback(() => {
    setIsBuffering(false);
    setIsPlaying(true);
  }, []);

  const handlePause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handleVideoError = useCallback((e) => {
    console.error('Video error:', e.target?.error);
    if (e.target?.error) {
      setVideoError('Failed to load video. Please try again.');
    }
    setIsBuffering(false);
  }, []);

  const handleTimeUpdate = useCallback(() => {
    // If video is playing and updating time, we're not buffering
    setIsBuffering(false);
  }, []);

  // Volume control functions
  const toggleMute = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
    }
  }, []);

  const handleVolumeChange = useCallback((e) => {
    const newVolume = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      videoRef.current.muted = newVolume === 0;
      setVolume(newVolume);
      setIsMuted(newVolume === 0);
    }
  }, []);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this video? This action cannot be undone.')) {
      return;
    }

    setDeleting(true);
    try {
      await deleteVideo(videoId);
      onDeleted?.();
      onClose?.();
    } catch (err) {
      setError(err.message || 'Failed to delete video');
    } finally {
      setDeleting(false);
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return 'N/A';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="modal-overlay">
        <div className="loading">
          <div className="loading-spinner"></div>
          <span className="loading-text">Loading video...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="modal-overlay">
        <div className="modal-content" style={{ maxWidth: '400px' }}>
          <div className="modal-body">
            <div className="alert alert-error">
              <span className="alert-icon">⚠️</span>
              {error}
            </div>
            <button onClick={onClose} className="btn btn-secondary">
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!video) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Video Player Container */}
        <div className="modal-video-container">
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
          
          {/* Buffering Indicator - only show when stalled with no data to play */}
          {isBuffering && (
            <div className="video-buffering-overlay">
              <div className="loading-spinner"></div>
              <span className="buffering-text">Loading...</span>
            </div>
          )}
          
          {/* Video Error Display */}
          {videoError && (
            <div className="video-error-overlay">
              <span className="error-icon">⚠️</span>
              <span>{videoError}</span>
              <button 
                className="btn btn-primary" 
                onClick={() => {
                  setVideoError(null);
                  if (videoRef.current) {
                    videoRef.current.load();
                  }
                }}
              >
                Retry
              </button>
            </div>
          )}
          
          {/* Native HTML5 Video Player - let browser handle buffering */}
          <video
            ref={videoRef}
            src={video.url}
            controls
            playsInline
            preload="auto"
            muted={false}
            volume={1}
            style={{ 
              width: '100%', 
              height: '100%', 
              objectFit: 'contain',
              backgroundColor: '#000'
            }}
            onStalled={handleStalled}
            onCanPlay={handleCanPlay}
            onCanPlayThrough={() => setIsBuffering(false)}
            onPlaying={handlePlaying}
            onPause={handlePause}
            onError={handleVideoError}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={(e) => {
              // Ensure audio is enabled when video loads
              e.target.muted = false;
              e.target.volume = 1;
            }}
            onVolumeChange={(e) => {
              setVolume(e.target.volume);
              setIsMuted(e.target.muted);
            }}
          >
            Your browser does not support the video tag.
          </video>
        </div>

        {/* Video Details */}
        <div className="modal-body">
          <h2 className="modal-title">{video.title}</h2>
          <p className="modal-description">
            {video.description || 'No description available for this video.'}
          </p>

          {/* Stats Grid */}
          <div className="modal-stats">
            <div className="stat-item">
              <div className="stat-value">{video.viewCount || 0}</div>
              <div className="stat-label">Views</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{formatSize(video.size)}</div>
              <div className="stat-label">Size</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{video.contentType?.split('/')[1]?.toUpperCase() || 'MP4'}</div>
              <div className="stat-label">Format</div>
            </div>
            <div className="stat-item">
              <div className="stat-value" style={{ fontSize: '1rem' }}>
                {formatDate(video.uploadedAt)}
              </div>
              <div className="stat-label">Uploaded</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="modal-actions">
            <button onClick={onClose} className="btn btn-secondary">
              ← Back to Library
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="btn btn-danger"
            >
              {deleting ? '⏳ Deleting...' : '🗑️ Delete Video'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
