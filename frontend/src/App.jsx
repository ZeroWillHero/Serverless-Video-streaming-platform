import React, { useState } from 'react';
import UploadComponent from './components/UploadComponent';
import VideoGallery from './components/VideoGallery';
import VideoPlayer from './components/VideoPlayer';
import './App.css';

export default function App() {
  const [selectedVideoId, setSelectedVideoId] = useState(null);
  const [refreshGallery, setRefreshGallery] = useState(0);

  const handleVideoUploaded = () => {
    setRefreshGallery((prev) => prev + 1);
  };

  const handleVideoDeleted = () => {
    setRefreshGallery((prev) => prev + 1);
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <span className="logo-icon">🎬</span>
            <div>
              <h1>V-STREAM</h1>
              <p className="header-subtitle">Serverless Video Platform</p>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h2>Stream Your Stories</h2>
          <p>
            Upload, manage, and stream your videos with our powerful serverless platform. 
            Fast, secure, and built for the modern web.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="main-content">
        <div className="content-grid">
          {/* Upload Section */}
          <div className="upload-section">
            <UploadComponent onSuccess={handleVideoUploaded} />
          </div>

          {/* Gallery Section */}
          <div className="gallery-section">
            <VideoGallery
              onVideoSelect={setSelectedVideoId}
              refreshTrigger={refreshGallery}
            />
          </div>
        </div>
      </main>

      {/* Video Player Modal */}
      {selectedVideoId && (
        <VideoPlayer
          videoId={selectedVideoId}
          onClose={() => setSelectedVideoId(null)}
          onDeleted={handleVideoDeleted}
        />
      )}

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <p>© 2026 <span>V-STREAM</span> • Built with GCP & React • Serverless Architecture</p>
        </div>
      </footer>
    </div>
  );
}
