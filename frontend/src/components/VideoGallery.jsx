import React, { useState, useEffect } from 'react';
import { getVideos } from '../api/client';
import VideoCard from './VideoCard';

export default function VideoGallery({ onVideoSelect, refreshTrigger }) {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);
        const response = await getVideos();
        setVideos(response.videos || []);
      } catch (err) {
        setError(err.message || 'Failed to load videos');
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, [refreshTrigger]);

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-spinner"></div>
        <span className="loading-text">Loading your videos...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error">
        <span className="alert-icon">⚠️</span>
        {error}
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <>
        <div className="gallery-header">
          <div className="gallery-title">
            <h2>Your Library</h2>
            <span className="video-count">0</span>
          </div>
        </div>
        <div className="empty-state">
          <div className="empty-icon">🎬</div>
          <h3>No videos yet</h3>
          <p>Upload your first video to get started!</p>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="gallery-header">
        <div className="gallery-title">
          <h2>Your Library</h2>
          <span className="video-count">{videos.length}</span>
        </div>
      </div>
      <div className="video-grid">
        {videos.map((video) => (
          <VideoCard
            key={video.id}
            video={video}
            onClick={() => onVideoSelect(video.id)}
          />
        ))}
      </div>
    </>
  );
}
