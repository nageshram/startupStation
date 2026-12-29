import ImageKit from 'imagekit';
import dotenv from 'dotenv';

dotenv.config();

let imagekitInstance = null;

export const isImageKitConfigured = () =>
  Boolean(
    process.env.IMAGEKIT_PUBLIC_KEY &&
      process.env.IMAGEKIT_PRIVATE_KEY &&
      process.env.IMAGEKIT_URL_ENDPOINT
  );

export const getImageKit = () => {
  if (!imagekitInstance) {
    if (!isImageKitConfigured()) {
      throw new Error(
        'ImageKit is not configured. Please set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, and IMAGEKIT_URL_ENDPOINT in backend/.env'
      );
    }
    imagekitInstance = new ImageKit({
      publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
      privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
      urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
    });
  }
  return imagekitInstance;
};

export const getImageKitEndpoint = () =>
  (process.env.IMAGEKIT_URL_ENDPOINT || '').replace(/\/+$/, '');

export default getImageKit;
