export interface ExifTelemetry {
  cameraModel: string;
  dateTaken: string;
  exposure: string;     // e.g. "1/350s"
  aperture: string;     // e.g. "f/1.78"
  iso: string;          // e.g. "50"
  focalLength: string;  // e.g. "24mm"
  latitude: number;
  longitude: number;
}

export interface MediaItem {
  id: string;
  uri: string;
  filename: string;
  format: 'JPEG' | 'PNG';
  album: string;
  locationName: string;
  exif: ExifTelemetry;
}
