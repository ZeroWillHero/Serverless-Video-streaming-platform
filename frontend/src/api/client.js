import axios from 'axios';

// Configure API client (Vite uses import.meta.env)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Generate presigned upload URL
 */
export const generateUploadUrl = async (fileName, contentType = 'video/mp4') => {
  try {
    const response = await api.post('/generateUploadUrl', {
      fileName,
      contentType,
    });
    return response.data;
  } catch (error) {
    console.error('Error generating upload URL:', error);
    throw error;
  }
};

/**
 * Upload video file to Cloud Storage
 */
export const uploadVideoFile = async (uploadUrl, file) => {
  try {
    const response = await axios.put(uploadUrl, file, {
      headers: {
        'Content-Type': file.type,
      },
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        return percentCompleted;
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error uploading video:', error);
    throw error;
  }
};

/**
 * Save video metadata
 */
export const saveVideoMetadata = async (videoData) => {
  try {
    const response = await api.post('/saveVideo', videoData);
    return response.data;
  } catch (error) {
    console.error('Error saving video metadata:', error);
    throw error;
  }
};

/**
 * Get all videos
 */
export const getVideos = async () => {
  try {
    const response = await api.get('/getVideos');
    return response.data;
  } catch (error) {
    console.error('Error fetching videos:', error);
    throw error;
  }
};

/**
 * Get single video by ID
 */
export const getVideo = async (videoId) => {
  try {
    const response = await api.get(`/getVideo/${videoId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching video:', error);
    throw error;
  }
};

/**
 * Delete video
 */
export const deleteVideo = async (videoId) => {
  try {
    const response = await api.delete(`/deleteVideo/${videoId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting video:', error);
    throw error;
  }
};

/**
 * Health check
 */
export const healthCheck = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('Health check failed:', error);
    throw error;
  }
};

export default api;
