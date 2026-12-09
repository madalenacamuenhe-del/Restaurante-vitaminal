import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  applyBrandThemeToDocument,
  BrandTheme,
  DEFAULT_BRAND_THEME,
  extractBrandColorsFromSource,
} from '../utils/colorExtractor';

interface ManagerStatus {
  configured: boolean;
  envManaged: boolean;
}

export interface ServerReservationItem {
  id: string;
  code: string;
  guestName: string;
  phone: string;
  guests: string;
  date: string;
  time: string;
  area: string;
  notes: string;
  createdAt: string;
}

interface ManagerContextValue {
  photosMap: Record<string, string>;
  brandTheme: BrandTheme;
  hasCustomTheme: boolean;
  isManager: boolean;
  status: ManagerStatus | null;
  authModalOpen: boolean;
  panelOpen: boolean;
  uploadingSlot: string | null;
  lastError: string | null;
  serverReservations: ServerReservationItem[];
  setAuthModalOpen: (open: boolean) => void;
  setPanelOpen: (open: boolean) => void;
  clearError: () => void;
  getPhotoUrl: (slotId: string, fallbackUrl: string) => string;
  getOptionalPhotoUrl: (slotId: string, fallbackUrl?: string) => string | undefined;
  isCustomPhoto: (slotId: string) => boolean;
  claimManagerPassword: (password: string) => Promise<void>;
  loginManager: (password: string) => Promise<void>;
  logoutManager: () => void;
  uploadPhoto: (slotId: string, file: File) => Promise<void>;
  resetPhoto: (slotId: string) => Promise<void>;
  updateBrandTheme: (theme: BrandTheme) => Promise<void>;
  extractColorsFromCurrentLogo: () => Promise<void>;
  resetBrandTheme: () => Promise<void>;
  refreshServerReservations: () => Promise<void>;
}

const ManagerContext = createContext<ManagerContextValue | null>(null);

async function fileToOptimizedDataUrl(file: File): Promise<string> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Selecione uma imagem no formato JPG, PNG ou WebP.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Não foi possível ler o ficheiro selecionado.'));
      }
    };
    reader.onerror = () => reject(new Error('Erro ao ler o ficheiro.'));
    reader.readAsDataURL(file);
  });

  if (file.size <= 2.5 * 1024 * 1024) {
    return rawDataUrl;
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Imagem inválida ou corrompida.'));
    image.src = rawDataUrl;
  });

  const maxDimension = 1600;
  let { width, height } = img;
  if (width > maxDimension || height > maxDimension) {
    const scale = Math.min(maxDimension / width, maxDimension / height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return rawDataUrl;
  }
  ctx.drawImage(img, 0, 0, width, height);

  const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
  return canvas.toDataURL(outputType, 0.88);
}

async function safeReadJson<T>(res: Response): Promise<T | null> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return null;
  }
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function ManagerProvider({ children }: { children: ReactNode }) {
  const [photosMap, setPhotosMap] = useState<Record<string, string>>({});
  const [brandTheme, setBrandTheme] = useState<BrandTheme>(DEFAULT_BRAND_THEME);
  const [hasCustomTheme, setHasCustomTheme] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<ManagerStatus | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [serverReservations, setServerReservations] = useState<
    ServerReservationItem[]
  >([]);

  const fetchInitialState = useCallback(async () => {
    try {
      const [photosRes, statusRes, themeRes] = await Promise.all([
        fetch('/api/photos'),
        fetch('/api/manager/status'),
        fetch('/api/theme'),
      ]);
      if (photosRes.ok) {
        const data = await safeReadJson<{ photos?: Record<string, string> }>(photosRes);
        if (data?.photos) setPhotosMap(data.photos);
      }
      if (statusRes.ok) {
        const statusData = await safeReadJson<ManagerStatus>(statusRes);
        if (statusData) setStatus(statusData);
      }
      if (themeRes.ok) {
        const themeData = await safeReadJson<{ theme?: BrandTheme | null }>(themeRes);
        if (themeData?.theme) {
          setBrandTheme(themeData.theme);
          setHasCustomTheme(true);
          applyBrandThemeToDocument(themeData.theme);
        } else {
          applyBrandThemeToDocument(DEFAULT_BRAND_THEME);
        }
      } else {
        applyBrandThemeToDocument(DEFAULT_BRAND_THEME);
      }
    } catch {
      applyBrandThemeToDocument(DEFAULT_BRAND_THEME);
    }
  }, []);

  useEffect(() => {
    void fetchInitialState();
  }, [fetchInitialState]);

  const clearError = useCallback(() => setLastError(null), []);

  const claimManagerPassword = useCallback(async (password: string) => {
    setLastError(null);
    const res = await fetch('/api/manager/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await safeReadJson<{ token?: string; error?: string }>(res);
    if (!data) {
      throw new Error(
        'O servidor de gestão não está ativo neste alojamento estático.'
      );
    }
    if (!res.ok || !data.token) {
      throw new Error(data.error || 'Não foi possível configurar a senha.');
    }
    setToken(data.token);
    setStatus({ configured: true, envManaged: false });
    setAuthModalOpen(false);
  }, []);

  const loginManager = useCallback(async (password: string) => {
    setLastError(null);
    const res = await fetch('/api/manager/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await safeReadJson<{ token?: string; error?: string }>(res);
    if (!data) {
      throw new Error(
        'O servidor de gestão não está ativo neste alojamento estático.'
      );
    }
    if (!res.ok || !data.token) {
      throw new Error(data.error || 'Senha incorreta.');
    }
    setToken(data.token);
    setAuthModalOpen(false);
  }, []);

  const logoutManager = useCallback(() => {
    setToken(null);
    setPanelOpen(false);
    setLastError(null);
    setServerReservations([]);
  }, []);

  const refreshServerReservations = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/reservations', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await safeReadJson<{ reservations?: ServerReservationItem[] }>(
        res
      );
      if (data?.reservations) {
        setServerReservations(data.reservations);
      }
    } catch {
      // Ignore network issues
    }
  }, [token]);

  const saveThemeWithToken = useCallback(
    async (activeToken: string, nextTheme: BrandTheme) => {
      const res = await fetch('/api/manager/theme', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${activeToken}`,
        },
        body: JSON.stringify(nextTheme),
      });
      const data = await safeReadJson<{ theme?: BrandTheme; error?: string }>(res);
      if (res.status === 401) {
        setToken(null);
        setAuthModalOpen(true);
        throw new Error(data?.error || 'A sessão expirou. Entre novamente.');
      }
      if (!res.ok || !data?.theme) {
        throw new Error(data?.error || 'Erro ao guardar as cores da marca.');
      }
      setBrandTheme(data.theme);
      setHasCustomTheme(true);
      applyBrandThemeToDocument(data.theme);
    },
    []
  );

  const updateBrandTheme = useCallback(
    async (nextTheme: BrandTheme) => {
      if (!token) {
        setAuthModalOpen(true);
        return;
      }
      setLastError(null);
      try {
        await saveThemeWithToken(token, nextTheme);
      } catch (err) {
        setLastError(
          err instanceof Error ? err.message : 'Erro ao atualizar cores.'
        );
      }
    },
    [token, saveThemeWithToken]
  );

  const resetBrandTheme = useCallback(async () => {
    if (!token) {
      setAuthModalOpen(true);
      return;
    }
    setLastError(null);
    try {
      const res = await fetch('/api/manager/theme', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setToken(null);
        setAuthModalOpen(true);
        return;
      }
      setBrandTheme(DEFAULT_BRAND_THEME);
      setHasCustomTheme(false);
      applyBrandThemeToDocument(DEFAULT_BRAND_THEME);
    } catch (err) {
      setLastError(
        err instanceof Error ? err.message : 'Erro ao restaurar cores.'
      );
    }
  }, [token]);

  const uploadPhoto = useCallback(
    async (slotId: string, file: File) => {
      if (!token) {
        setAuthModalOpen(true);
        throw new Error('Inicie sessão como gerente para trocar fotografias.');
      }

      setLastError(null);
      setUploadingSlot(slotId);
      try {
        const dataUrl = await fileToOptimizedDataUrl(file);
        const res = await fetch('/api/manager/photos', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ slotId, dataUrl }),
        });

        const data = await safeReadJson<{
          photos?: Record<string, string>;
          error?: string;
        }>(res);

        if (res.status === 401) {
          setToken(null);
          setAuthModalOpen(true);
          throw new Error(data?.error || 'A sessão expirou. Entre novamente.');
        }

        if (!res.ok || !data?.photos) {
          throw new Error(data?.error || 'Erro ao guardar a fotografia.');
        }

        setPhotosMap(data.photos);

        // Automatically extract and apply brand colors whenever the logo is updated
        if (slotId === 'logo') {
          try {
            const extracted = await extractBrandColorsFromSource(file);
            await saveThemeWithToken(token, extracted);
          } catch {
            // Keep existing theme if extraction fails on an unusual image
          }
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Erro ao enviar fotografia.';
        setLastError(message);
        throw err;
      } finally {
        setUploadingSlot(null);
      }
    },
    [token, saveThemeWithToken]
  );

  const extractColorsFromCurrentLogo = useCallback(async () => {
    if (!token) {
      setAuthModalOpen(true);
      return;
    }
    const logoUrl = photosMap['logo'];
    if (!logoUrl) {
      setLastError('Carregue primeiro o logótipo do restaurante.');
      return;
    }
    setLastError(null);
    try {
      const extracted = await extractBrandColorsFromSource(logoUrl);
      await saveThemeWithToken(token, extracted);
    } catch (err) {
      setLastError(
        err instanceof Error
          ? err.message
          : 'Não foi possível extrair as cores do logótipo.'
      );
    }
  }, [token, photosMap, saveThemeWithToken]);

  const resetPhoto = useCallback(
    async (slotId: string) => {
      if (!token) {
        setAuthModalOpen(true);
        return;
      }

      setLastError(null);
      setUploadingSlot(slotId);
      try {
        const res = await fetch(
          `/api/manager/photos/${encodeURIComponent(slotId)}`,
          {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await safeReadJson<{
          photos?: Record<string, string>;
          error?: string;
        }>(res);

        if (res.status === 401) {
          setToken(null);
          setAuthModalOpen(true);
          return;
        }

        if (!res.ok || !data?.photos) {
          throw new Error(data?.error || 'Não foi possível restaurar a foto.');
        }

        setPhotosMap(data.photos);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Erro ao restaurar fotografia.';
        setLastError(message);
      } finally {
        setUploadingSlot(null);
      }
    },
    [token]
  );

  const getPhotoUrl = useCallback(
    (slotId: string, fallbackUrl: string) => photosMap[slotId] || fallbackUrl,
    [photosMap]
  );

  const getOptionalPhotoUrl = useCallback(
    (slotId: string, fallbackUrl?: string) => photosMap[slotId] || fallbackUrl,
    [photosMap]
  );

  const isCustomPhoto = useCallback(
    (slotId: string) => Boolean(photosMap[slotId]),
    [photosMap]
  );

  return (
    <ManagerContext.Provider
      value={{
        photosMap,
        brandTheme,
        hasCustomTheme,
        isManager: Boolean(token),
        status,
        authModalOpen,
        panelOpen,
        uploadingSlot,
        lastError,
        serverReservations,
        setAuthModalOpen,
        setPanelOpen,
        clearError,
        getPhotoUrl,
        getOptionalPhotoUrl,
        isCustomPhoto,
        claimManagerPassword,
        loginManager,
        logoutManager,
        uploadPhoto,
        resetPhoto,
        updateBrandTheme,
        extractColorsFromCurrentLogo,
        resetBrandTheme,
        refreshServerReservations,
      }}
    >
      {children}
    </ManagerContext.Provider>
  );
}

export function useManager(): ManagerContextValue {
  const context = useContext(ManagerContext);
  if (!context) {
    throw new Error('useManager must be used within ManagerProvider');
  }
  return context;
}
