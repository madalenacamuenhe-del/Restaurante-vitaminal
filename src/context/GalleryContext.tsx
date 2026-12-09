import { createContext, ReactNode, useCallback, useContext, useState } from 'react';
import { scrollToSection } from '../utils/scroll';

export type GalleryFilterKey = 'todas' | 'espaco' | 'equipa' | 'sabores';

interface GalleryContextValue {
  lightboxIndex: number | null;
  filterKey: GalleryFilterKey;
  setFilterKey: (key: GalleryFilterKey) => void;
  openGalleryAt: (index?: number) => void;
  openGallerySectionAndViewer: (index?: number) => void;
  closeGallery: () => void;
  setLightboxIndex: (index: number | null) => void;
}

const GalleryContext = createContext<GalleryContextValue | null>(null);

export function GalleryProvider({ children }: { children: ReactNode }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [filterKey, setFilterKey] = useState<GalleryFilterKey>('todas');

  const openGalleryAt = useCallback((index = 0) => {
    setFilterKey('todas');
    setLightboxIndex(index);
  }, []);

  const openGallerySectionAndViewer = useCallback((index = 0) => {
    setFilterKey('todas');
    scrollToSection('galeria');
    window.setTimeout(() => {
      setLightboxIndex(index);
    }, 180);
  }, []);

  const closeGallery = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  return (
    <GalleryContext.Provider
      value={{
        lightboxIndex,
        filterKey,
        setFilterKey,
        openGalleryAt,
        openGallerySectionAndViewer,
        closeGallery,
        setLightboxIndex,
      }}
    >
      {children}
    </GalleryContext.Provider>
  );
}

export function useGallery(): GalleryContextValue {
  const context = useContext(GalleryContext);
  if (!context) {
    throw new Error('useGallery must be used within GalleryProvider');
  }
  return context;
}
