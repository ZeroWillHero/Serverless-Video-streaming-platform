import React from 'react';

export default function VideoCard({ video, onClick }) {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  };

  const formatSize = (bytes) => {
    if (!bytes) return 'Unknown';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="video-card" onClick={onClick}>
      {/* Thumbnail */}
      <div className="video-thumbnail">
        <span className="video-thumbnail-icon">🎬</span>
        <div className="video-thumbnail-overlay"></div>
        <div className="play-button"></div>
      </div>

      {/* Video Info */}
      <div className="video-info">
        <h3>{video.title}</h3>
        <p>{video.description || 'No description available'}</p>
        
        <div className="video-meta">
          <div className="video-meta-item">
            <span className="video-meta-icon">👁️</span>
            <span>{video.viewCount || 0} views</span>
          </div>
          <div className="video-meta-item">
            <span className="video-meta-icon">📅</span>
            <span>{formatDate(video.uploadedAt)}</span>
          </div>
          <div className="video-meta-item">
            <span className="video-meta-icon">💾</span>
            <span>{formatSize(video.size)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
