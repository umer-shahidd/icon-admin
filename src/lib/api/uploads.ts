import axios from 'axios';

const UPLOAD_API_BASE_URL = 'https://panel.iconapp.co/api';

export interface UploadImageResponse {
  message: string;
  key: string;
  bucket: string;
  url: string;
}

/**
 * Upload an image file to the server
 * @param file - The image file to upload
 * @returns Promise with the upload response containing the image URL
 */
export const uploadImage = async (file: File): Promise<UploadImageResponse> => {
  // Get the auth token from localStorage
  const token = localStorage.getItem('token');
  
  if (!token) {
    throw new Error('Authentication token not found. Please log in again.');
  }

  // Create FormData
  const formData = new FormData();
  formData.append('file', file);

  // Make the upload request
  const response = await axios.post<UploadImageResponse>(
    `${UPLOAD_API_BASE_URL}/uploads/image`,
    formData,
    {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    }
  );

  return response.data;
};

