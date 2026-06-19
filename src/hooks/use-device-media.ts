import { useState, useEffect, useCallback } from 'react';
import { Platform } from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import { MediaItem } from '../types/media';

export interface DeviceAlbumData {
  name: string;
  count: number;
  coverUri: string;
}

export function useDeviceMedia() {
  const [permissionResponse, requestPermission] = MediaLibrary.usePermissions();
  const [localPermissionStatus, setLocalPermissionStatus] = useState<string>('undetermined');
  const [deviceMedia, setDeviceMedia] = useState<MediaItem[]>([]);
  const [deviceAlbums, setDeviceAlbums] = useState<DeviceAlbumData[]>([]);
  
  // Pagination States
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [endCursor, setEndCursor] = useState<string | undefined>(undefined);
  const [hasNextPage, setHasNextPage] = useState(false);

  // Helper to map native assets to type-safe MediaItems
  const mapAssetsToMediaItems = useCallback(async (assets: any[]): Promise<MediaItem[]> => {
    return Promise.all(
      assets.map(async (assetItem) => {
        try {
          const asset = assetItem as any;
          const info = await MediaLibrary.getAssetInfoAsync(asset.id);
          const exif = (info.exif || {}) as any;
          const location = (info.location || {}) as any;
          const format = asset.filename.toLowerCase().endsWith('.png') ? 'PNG' : 'JPEG';

          // Convert exposure time floats to fractional shutter speed (e.g. 0.004 -> 1/250s)
          let shutterSpeed = '1/125s';
          if (exif.ExposureTime) {
            const exp = parseFloat(exif.ExposureTime);
            if (exp > 0) {
              shutterSpeed = exp >= 1 ? `${exp.toFixed(1)}s` : `1/${Math.round(1 / exp)}s`;
            }
          }

          let isoValue = '100';
          if (exif.ISOSpeedRatings) {
            isoValue = String(
              Array.isArray(exif.ISOSpeedRatings) ? exif.ISOSpeedRatings[0] : exif.ISOSpeedRatings
            );
          }

          return {
            id: asset.id,
            uri: asset.uri,
            filename: asset.filename || `IMG_${asset.id.slice(0, 4)}.${format.toLowerCase()}`,
            format: format as 'JPEG' | 'PNG',
            album: 'Camera Roll',
            locationName: info.location ? 'GPS Location' : 'Local Device',
            exif: {
              cameraModel: exif.Model || exif.Make || 'Smartphone Camera',
              dateTaken: asset.creationTime 
                ? new Date(asset.creationTime).toISOString().split('T')[0] 
                : new Date().toISOString().split('T')[0],
              exposure: shutterSpeed,
              aperture: exif.FNumber ? `f/${exif.FNumber}` : 'f/1.8',
              iso: isoValue,
              focalLength: exif.FocalLength ? `${exif.FocalLength}mm` : '24mm',
              latitude: location.latitude || 0,
              longitude: location.longitude || 0,
            },
          };
        } catch {
          const asset = assetItem as any;
          const format = asset.filename.toLowerCase().endsWith('.png') ? 'PNG' : 'JPEG';
          return {
            id: asset.id,
            uri: asset.uri,
            filename: asset.filename || 'image.jpg',
            format: format as 'JPEG' | 'PNG',
            album: 'Camera Roll',
            locationName: 'Local Device',
            exif: {
              cameraModel: 'Smartphone Camera',
              dateTaken: asset.creationTime 
                ? new Date(asset.creationTime).toISOString().split('T')[0] 
                : new Date().toISOString().split('T')[0],
              exposure: '1/125s',
              aperture: 'f/2.0',
              iso: '100',
              focalLength: '24mm',
              latitude: 0,
              longitude: 0,
            },
          };
        }
      })
    );
  }, []);

  // Fetch first page (20 photos)
  const fetchDevicePhotos = useCallback(async () => {
    if (Platform.OS === 'web') return;
    setIsLoading(true);
    try {
      const assetsResult = await MediaLibrary.getAssetsAsync({
        first: 20,
        sortBy: ['creationTime'],
        mediaType: ['photo'],
      });

      const mappedItems = await mapAssetsToMediaItems(assetsResult.assets as any);
      setDeviceMedia(mappedItems);
      setEndCursor(assetsResult.endCursor);
      setHasNextPage(assetsResult.hasNextPage);
    } catch (error) {
      console.log('Error loading initial device gallery photos:', error);
    } finally {
      setIsLoading(false);
    }
  }, [mapAssetsToMediaItems]);

  // Fetch next page of photos
  const loadMorePhotos = useCallback(async () => {
    if (Platform.OS === 'web' || isLoadingMore || !hasNextPage || !endCursor) return;
    setIsLoadingMore(true);
    try {
      const assetsResult = await MediaLibrary.getAssetsAsync({
        first: 20,
        after: endCursor,
        sortBy: ['creationTime'],
        mediaType: ['photo'],
      });

      const mappedNewItems = await mapAssetsToMediaItems(assetsResult.assets as any);
      setDeviceMedia((prev) => [...prev, ...mappedNewItems]);
      setEndCursor(assetsResult.endCursor);
      setHasNextPage(assetsResult.hasNextPage);
    } catch (error) {
      console.log('Error loading more device gallery photos:', error);
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, hasNextPage, endCursor, mapAssetsToMediaItems]);

  // Fetch actual folders (albums) from device
  const fetchDeviceAlbums = useCallback(async () => {
    if (Platform.OS === 'web') return;
    try {
      const albums = await MediaLibrary.getAlbumsAsync();
      const albumsWithCovers = await Promise.all(
        albums.map(async (album) => {
          try {
            const assetsResult = await MediaLibrary.getAssetsAsync({
              album: album.id,
              first: 1,
              mediaType: ['photo'],
            });
            return {
              name: album.title,
              count: album.assetCount,
              coverUri: assetsResult.assets[0]?.uri || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800',
            };
          } catch {
            return {
              name: album.title,
              count: album.assetCount,
              coverUri: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800',
            };
          }
        })
      );
      // Only keep albums with actual photo count > 0
      setDeviceAlbums(albumsWithCovers.filter((a) => a.count > 0));
    } catch (error) {
      console.log('Error fetching device albums:', error);
    }
  }, []);

  // Sync local permission status with hook state
  useEffect(() => {
    if (permissionResponse) {
      setLocalPermissionStatus(permissionResponse.status);
    }
  }, [permissionResponse]);

  // Check permission on mount and trigger loading if already granted or limited
  useEffect(() => {
    let active = true;
    async function checkCurrentPermission() {
      try {
        const res = await MediaLibrary.getPermissionsAsync();
        if (active) {
          setLocalPermissionStatus(res.status);
          if ((res.status as string) === 'granted' || (res.status as string) === 'limited') {
            fetchDevicePhotos();
            fetchDeviceAlbums();
          }
        }
      } catch (err) {
        console.log('Error checking permissions asynchronously:', err);
      }
    }
    checkCurrentPermission();
    return () => {
      active = false;
    };
  }, [fetchDevicePhotos, fetchDeviceAlbums]);

  const requestLibraryAccess = useCallback(async () => {
    const result = await requestPermission();
    setLocalPermissionStatus(result.status);
    const hasAccess = (result.status as string) === 'granted' || (result.status as string) === 'limited';
    if (hasAccess) {
      await fetchDevicePhotos();
      await fetchDeviceAlbums();
    }
    return hasAccess;
  }, [requestPermission, fetchDevicePhotos, fetchDeviceAlbums]);

  return {
    deviceMedia,
    deviceAlbums,
    permissionStatus: localPermissionStatus,
    isLoading,
    isLoadingMore,
    hasNextPage,
    requestLibraryAccess,
    loadMorePhotos,
    refreshLibrary: () => {
      fetchDevicePhotos();
      fetchDeviceAlbums();
    },
  };
}
