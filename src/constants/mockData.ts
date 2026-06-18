import { MediaItem } from '../types/media';

export const MOCK_MEDIA_ITEMS: MediaItem[] = [
  {
    id: '1',
    uri: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=800',
    filename: 'yosemite_sunset.jpg',
    format: 'JPEG',
    album: 'Nature',
    locationName: 'Yosemite National Park, California',
    exif: {
      cameraModel: 'iPhone 15 Pro',
      dateTaken: '2026-06-10',
      exposure: '1/350s',
      aperture: 'f/1.78',
      iso: '50',
      focalLength: '24mm',
      latitude: 37.865101,
      longitude: -119.538330
    }
  },
  {
    id: '2',
    uri: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=800',
    filename: 'tokyo_neon.png',
    format: 'PNG',
    album: 'Travel',
    locationName: 'Shinjuku, Tokyo, Japan',
    exif: {
      cameraModel: 'Sony A7R V',
      dateTaken: '2026-05-18',
      exposure: '1/80s',
      aperture: 'f/1.4',
      iso: '400',
      focalLength: '35mm',
      latitude: 35.693840,
      longitude: 139.703549
    }
  },
  {
    id: '3',
    uri: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=800',
    filename: 'iceland_waterfall.jpg',
    format: 'JPEG',
    album: 'Nature',
    locationName: 'Skógafoss, Iceland',
    exif: {
      cameraModel: 'Canon EOS R5',
      dateTaken: '2026-06-12',
      exposure: '1/1000s',
      aperture: 'f/4.0',
      iso: '100',
      focalLength: '70mm',
      latitude: 63.532015,
      longitude: -19.511606
    }
  },
  {
    id: '4',
    uri: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?q=80&w=800',
    filename: 'nyc_skyline.jpg',
    format: 'JPEG',
    album: 'Travel',
    locationName: 'Manhattan, New York, USA',
    exif: {
      cameraModel: 'Fujifilm X-T5',
      dateTaken: '2025-12-25',
      exposure: '1/125s',
      aperture: 'f/5.6',
      iso: '200',
      focalLength: '50mm',
      latitude: 40.758895,
      longitude: -73.985131
    }
  },
  {
    id: '5',
    uri: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800',
    filename: 'desk_setup.jpg',
    format: 'JPEG',
    album: 'Work',
    locationName: 'Home Studio',
    exif: {
      cameraModel: 'Sony A7R V',
      dateTaken: '2026-06-05',
      exposure: '1/60s',
      aperture: 'f/2.0',
      iso: '320',
      focalLength: '50mm',
      latitude: 34.052234,
      longitude: -118.243684
    }
  },
  {
    id: '6',
    uri: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?q=80&w=800',
    filename: 'cozy_cabin.jpg',
    format: 'JPEG',
    album: 'Nature',
    locationName: 'Aspen, Colorado',
    exif: {
      cameraModel: 'iPhone 15 Pro',
      dateTaken: '2026-01-15',
      exposure: '1/120s',
      aperture: 'f/2.2',
      iso: '125',
      focalLength: '13mm',
      latitude: 39.191097,
      longitude: -106.817535
    }
  },
  {
    id: '7',
    uri: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?q=80&w=800',
    filename: 'morning_coffee.jpg',
    format: 'JPEG',
    album: 'Life',
    locationName: 'Local Café',
    exif: {
      cameraModel: 'Google Pixel 8 Pro',
      dateTaken: '2026-06-17',
      exposure: '1/180s',
      aperture: 'f/1.68',
      iso: '50',
      focalLength: '25mm',
      latitude: 37.774929,
      longitude: -122.419416
    }
  },
  {
    id: '8',
    uri: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800',
    filename: 'Screenshot_20260615.png',
    format: 'PNG',
    album: 'Screenshots',
    locationName: 'Device Screen',
    exif: {
      cameraModel: 'Google Pixel 8 Pro',
      dateTaken: '2026-06-15',
      exposure: '1/250s',
      aperture: 'f/1.9',
      iso: '100',
      focalLength: '24mm',
      latitude: 0.0,
      longitude: 0.0
    }
  }
];

export const SUGGESTION_CHIPS = [
  'June 2026',
  'iPhone',
  'Yosemite',
  'Screenshots',
  'Travel',
  'Nature',
  'Sony A7R V'
];
