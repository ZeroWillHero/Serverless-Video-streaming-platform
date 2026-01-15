import React, { useState } from 'react';
import { generateUploadUrl, uploadVideoFile, saveVideoMetadata } from '../api/client';

export default function UploadComponent({ onSuccess }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setError(null);
    setSuccess(false);
    
    // Auto-fill title from filename if empty
    if (selectedFile && !title) {
      const nameWithoutExt = selectedFile.name.replace(/\.[^/.]+$/, '');
      setTitle(nameWithoutExt.replace(/[-_]/g, ' '));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      setError('Please select a video file');
      return;
    }

    if (!title.trim()) {
      setError('Please enter a video title');
      return;
    }

    setUploading(true);
    setError(null);
    setSuccess(false);
    setProgress(10);

    try {
      // Step 1: Generate upload URL
      setProgress(20);
      const { uploadUrl } = await generateUploadUrl(file.name, file.type);

      // Step 2: Upload file to Cloud Storage
      setProgress(40);
      await uploadVideoFile(uploadUrl, file);
      setProgress(70);

      // Step 3: Save metadata to Firestore
      const bucketName = import.meta.env.VITE_BUCKET_NAME || 'video_streaming_bucket';
      const gcsUrl = `https://storage.googleapis.com/${bucketName}/${file.name}`;
      await saveVideoMetadata({
        title: title.trim(),
        description: description.trim(),
        fileName: file.name,
        url: gcsUrl,
        size: file.size,
        contentType: file.type,
      });

      setProgress(100);
      setSuccess(true);
      setFile(null);
      setTitle('');
      setDescription('');
      
      // Notify parent component
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 1000);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <>
      <div className="upload-header">
        <div className="upload-icon">📤</div>
        <h2>Upload Video</h2>
      </div>

      {error && (
        <div className="alert alert-error">
          <span className="alert-icon">⚠️</span>
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <span className="alert-icon">✅</span>
          Video uploaded successfully!
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Title Input */}
        <div className="form-group">
          <label>Video Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter a catchy title..."
            disabled={uploading}
          />
        </div>

        {/* Description Input */}
        <div className="form-group">
          <label>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What's your video about?"
            disabled={uploading}
            rows="3"
          />
        </div>

        {/* File Drop Zone */}
        <div className="form-group">
          <label>Video File</label>
          <div className="file-drop-zone">
            <input
              type="file"
              accept="video/mp4,video/quicktime,video/x-msvideo,video/webm"
              onChange={handleFileChange}
              disabled={uploading}
            />
            <div className="file-drop-icon">🎥</div>
            <div className="file-drop-text">
              <span>Click to upload</span> or drag and drop
            </div>
            <div className="file-formats">MP4, MOV, AVI, WebM</div>
            
            {file && (
              <div className="file-info">
                <span className="file-info-icon">📹</span>
                <div className="file-info-details">
                  <div className="file-info-name">{file.name}</div>
                  <div className="file-info-size">{formatFileSize(file.size)}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        {uploading && (
          <div className="progress-container">
            <div className="progress-header">
              <span className="progress-label">Uploading...</span>
              <span className="progress-percent">{progress}%</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={uploading || !file}
          className="btn btn-primary"
        >
          {uploading ? (
            <>⏳ Uploading...</>
          ) : (
            <>🚀 Upload Video</>
          )}
        </button>
      </form>
    </>
  );
}
