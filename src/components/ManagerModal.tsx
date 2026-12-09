import { FormEvent, useEffect, useState } from 'react';
import {
  CalendarCheck,
  ImagePlus,
  KeyRound,
  Lock,
  LogOut,
  Palette,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useManager } from '../context/ManagerContext';
import { GALLERY_PHOTOS, MENU_ITEMS, OFFICIAL_ASSETS } from '../data/vitaminalData';
import { ManagerPhotoAction } from './ManagerPhotoAction';
import { SafeImage } from './SafeImage';

const PRIMARY_SLOTS = [
  {
    slotId: 'logo',
    label: 'Logótipo do Restaurante (Instagram)',
    fallbackUrl: OFFICIAL_ASSETS.logo,
    description:
      'Ao carregar o logótipo, as cores do site adaptam-se automaticamente à marca.',
  },
  {
    slotId: 'hero',
    label: 'Fotografia Principal (Início)',
    fallbackUrl: OFFICIAL_ASSETS.loungeCounter,
    description: 'Imagem de destaque do salão e balcão exibida no topo da página.',
  },
  {
    slotId: 'about',
    label: 'Fotografia Sobre o Restaurante',
    fallbackUrl: OFFICIAL_ASSETS.terraceWindow,
    description: 'Imagem da secção de apresentação e esplanada.',
  },
];

export function ManagerModal() {
  const {
    isManager,
    status,
    authModalOpen,
    panelOpen,
    lastError,
    brandTheme,
    hasCustomTheme,
    isCustomPhoto,
    uploadingSlot: _uploading,
    serverReservations,
    setAuthModalOpen,
    setPanelOpen,
    clearError,
    claimManagerPassword,
    loginManager,
    logoutManager,
    getOptionalPhotoUrl,
    updateBrandTheme,
    extractColorsFromCurrentLogo,
    resetBrandTheme,
    refreshServerReservations,
  } = useManager();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (isManager && panelOpen) {
      void refreshServerReservations();
    }
  }, [isManager, panelOpen, refreshServerReservations]);

  useEffect(() => {
    if (!authModalOpen && !panelOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAuthModalOpen(false);
        setPanelOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authModalOpen, panelOpen, setAuthModalOpen, setPanelOpen]);

  const isFirstSetup = status ? !status.configured : false;

  const handleAuthSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    if (isFirstSetup) {
      if (password.length < 6) {
        setFormError('A senha deve ter pelo menos 6 caracteres.');
        return;
      }
      if (password !== confirmPassword) {
        setFormError('As senhas não coincidem.');
        return;
      }
    } else if (!password) {
      setFormError('Introduza a senha de gerente.');
      return;
    }

    setSubmitting(true);
    try {
      if (isFirstSetup) {
        await claimManagerPassword(password);
      } else {
        await loginManager(password);
      }
      setPassword('');
      setConfirmPassword('');
      setPanelOpen(true);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Erro ao autenticar gerente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Auth / First-Run Setup Modal */}
      {authModalOpen && !isManager && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Acesso reservado ao gerente"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          onClick={() => setAuthModalOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-[#542C39]/15 bg-[#FDFBF9] p-6 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setAuthModalOpen(false)}
              aria-label="Fechar janela de acesso"
              className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#231419]/70 hover:bg-[var(--brand-tint-primary)] hover:text-[#231419]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              {isFirstSetup ? (
                <KeyRound className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Lock className="h-5 w-5" aria-hidden="true" />
              )}
            </div>

            <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#231419]">
              {isFirstSetup
                ? 'Configurar Acesso de Gerente'
                : 'Área do Gerente'}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4E3A41]">
              {isFirstSetup
                ? 'Defina a senha exclusiva do gerente para poder trocar fotografias, carregar o logótipo oficial e ajustar as cores da marca.'
                : 'Introduza a senha de gerente para desbloquear a troca de fotografias e cores.'}
            </p>

            <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="manager-password"
                  className="block text-xs font-semibold text-[#231419]"
                >
                  {isFirstSetup ? 'Nova senha (mínimo 6 caracteres)' : 'Senha'}
                </label>
                <input
                  id="manager-password"
                  type="password"
                  autoComplete={isFirstSetup ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#542C39]/25 bg-white px-3.5 py-2 text-sm text-[#231419] focus:border-[var(--brand-accent)] focus:outline-none"
                  placeholder="••••••••"
                  required
                />
              </div>

              {isFirstSetup && (
                <div>
                  <label
                    htmlFor="manager-password-confirm"
                    className="block text-xs font-semibold text-[#231419]"
                  >
                    Confirmar senha
                  </label>
                  <input
                    id="manager-password-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#542C39]/25 bg-white px-3.5 py-2 text-sm text-[#231419] focus:border-[var(--brand-accent)] focus:outline-none"
                    placeholder="••••••••"
                    required
                  />
                </div>
              )}

              {formError && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
                >
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: 'var(--brand-primary)' }}
              >
                {submitting
                  ? 'A verificar...'
                  : isFirstSetup
                    ? 'Guardar Senha e Entrar'
                    : 'Entrar como Gerente'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Compact Sticky Manager Bar (Shown only when authenticated) */}
      {isManager && (
        <div
          className="fixed right-4 bottom-4 left-4 z-40 mx-auto flex max-w-2xl items-center justify-between gap-3 rounded-xl border border-white/15 px-4 py-2.5 text-white shadow-xl"
          style={{ backgroundColor: 'var(--brand-primary-dark)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--brand-highlight)' }}
              aria-hidden="true"
            />
            <span className="truncate text-xs font-medium sm:text-sm">
              Modo Gerente ativo · Fotos e cores da marca
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPanelOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            >
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Gerir Fotos &amp; Cores</span>
            </button>

            <button
              type="button"
              onClick={logoutManager}
              aria-label="Terminar sessão de gerente"
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/25 px-2.5 py-1.5 text-xs font-medium text-white/95 transition-colors hover:bg-white/10 whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      )}

      {/* Centralized Photo & Brand Color Management Drawer */}
      {isManager && panelOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Gestor de fotografias e cores do Vitaminal"
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
          onClick={() => setPanelOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-lg flex-col bg-[#FDFBF9] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#542C39]/12 px-6 py-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#231419]">
                  Gestor de Fotos &amp; Cores
                </h2>
                <p className="text-xs text-[#4E3A41]">
                  Carregue o logótipo oficial para sincronizar automaticamente as
                  cores.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                aria-label="Fechar gestor"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#4E3A41] hover:bg-[var(--brand-tint-primary)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {lastError && (
              <div className="mx-6 mt-4 flex items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
                <span>{lastError}</span>
                <button
                  type="button"
                  onClick={clearError}
                  className="text-red-700 underline"
                >
                  Fechar
                </button>
              </div>
            )}

            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              {/* Brand Colors Extracted From Logo */}
              <div className="rounded-xl border border-[#542C39]/12 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Palette
                      className="h-4 w-4"
                      style={{ color: 'var(--brand-accent)' }}
                      aria-hidden="true"
                    />
                    <h3 className="text-xs font-bold tracking-wider text-[#231419] uppercase">
                      Cores Baseadas no Logótipo
                    </h3>
                  </div>

                  {hasCustomTheme && (
                    <button
                      type="button"
                      onClick={() => void resetBrandTheme()}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#4E3A41] hover:text-[#231419]"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Restaurar padrão</span>
                    </button>
                  )}
                </div>

                <p className="mt-1.5 text-xs text-[#4E3A41]">
                  As cores abaixo aplicam-se a todo o site e são extraídas
                  automaticamente quando carrega o logótipo do restaurante.
                </p>

                <div className="mt-4 grid grid-cols-3 gap-3">
                  <label className="flex flex-col gap-1 text-xs font-medium text-[#433037]">
                    <span>Cor Principal</span>
                    <input
                      type="color"
                      value={brandTheme.primary}
                      onChange={(e) =>
                        void updateBrandTheme({
                          ...brandTheme,
                          primary: e.target.value.toUpperCase(),
                        })
                      }
                      className="h-10 w-full cursor-pointer rounded-lg border border-[#542C39]/20 bg-white p-1"
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-xs font-medium text-[#433037]">
                    <span>Cor de Destaque</span>
                    <input
                      type="color"
                      value={brandTheme.accent}
                      onChange={(e) =>
                        void updateBrandTheme({
                          ...brandTheme,
                          accent: e.target.value.toUpperCase(),
                        })
                      }
                      className="h-10 w-full cursor-pointer rounded-lg border border-[#542C39]/20 bg-white p-1"
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-xs font-medium text-[#433037]">
                    <span>Realce</span>
                    <input
                      type="color"
                      value={brandTheme.highlight}
                      onChange={(e) =>
                        void updateBrandTheme({
                          ...brandTheme,
                          highlight: e.target.value.toUpperCase(),
                        })
                      }
                      className="h-10 w-full cursor-pointer rounded-lg border border-[#542C39]/20 bg-white p-1"
                    />
                  </label>
                </div>

                {isCustomPhoto('logo') && (
                  <button
                    type="button"
                    onClick={() => void extractColorsFromCurrentLogo()}
                    className="mt-3 inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#542C39]/20 bg-[#FDFBF9] px-3 py-1.5 text-xs font-semibold text-[#231419] hover:bg-[var(--brand-tint-primary)]"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Extrair cores automaticamente do logótipo</span>
                  </button>
                )}
              </div>

              {/* Primary Brand & Sections */}
              <div>
                <h3
                  className="text-xs font-bold tracking-wider uppercase"
                  style={{ color: 'var(--brand-primary)' }}
                >
                  Logótipo &amp; Secções Principais
                </h3>
                <div className="mt-3 space-y-3">
                  {PRIMARY_SLOTS.map((slot) => {
                    const currentUrl = getOptionalPhotoUrl(
                      slot.slotId,
                      slot.fallbackUrl || undefined
                    );
                    return (
                      <div
                        key={slot.slotId}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#542C39]/12 bg-white p-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-black/5">
                            {currentUrl ? (
                              <SafeImage
                                src={currentUrl}
                                alt={slot.label}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-[#231419]">
                                Logo
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#231419]">
                              {slot.label}
                            </p>
                            <p className="line-clamp-2 text-xs text-[#4E3A41]">
                              {slot.description}
                            </p>
                          </div>
                        </div>
                        <ManagerPhotoAction
                          slotId={slot.slotId}
                          label={slot.label}
                          compact
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Gallery Photos */}
              <div>
                <h3
                  className="text-xs font-bold tracking-wider uppercase"
                  style={{ color: 'var(--brand-primary)' }}
                >
                  Galeria do Restaurante
                </h3>
                <div className="mt-3 space-y-3">
                  {GALLERY_PHOTOS.map((photo) => {
                    const slotId = `gallery:${photo.id}`;
                    const currentUrl = getOptionalPhotoUrl(slotId, photo.src);
                    return (
                      <div
                        key={slotId}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#542C39]/12 bg-white p-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-black/5">
                            <SafeImage
                              src={currentUrl || photo.src}
                              alt={photo.alt}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#231419]">
                              {photo.category}
                            </p>
                            <p className="line-clamp-1 text-xs text-[#4E3A41]">
                              {photo.caption}
                            </p>
                          </div>
                        </div>
                        <ManagerPhotoAction
                          slotId={slotId}
                          label={photo.category}
                          compact
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Incoming Table Reservations */}
              <div>
                <div className="flex items-center justify-between">
                  <h3
                    className="flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase"
                    style={{ color: 'var(--brand-primary)' }}
                  >
                    <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reservas Recebidas ({serverReservations.length})</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => void refreshServerReservations()}
                    className="text-xs font-semibold text-[var(--brand-accent)] hover:underline"
                  >
                    Atualizar
                  </button>
                </div>

                {serverReservations.length === 0 ? (
                  <p className="mt-2 rounded-xl border border-[#542C39]/12 bg-white p-3.5 text-xs text-[#4E3A41]">
                    Ainda não existem reservas registadas no servidor.
                  </p>
                ) : (
                  <div className="mt-2.5 space-y-2">
                    {serverReservations.slice(0, 10).map((resItem) => (
                      <div
                        key={resItem.id}
                        className="rounded-xl border border-[#542C39]/12 bg-white p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#231419]">
                            {resItem.guestName}
                          </span>
                          <span className="font-bold text-[var(--brand-accent)] tabular-nums">
                            {resItem.code}
                          </span>
                        </div>
                        <p className="mt-1 text-[#4E3A41] tabular-nums">
                          {resItem.date} · {resItem.time} · {resItem.guests} ·{' '}
                          {resItem.area}
                        </p>
                        <p className="mt-0.5 text-[#6F5961] tabular-nums">
                          Tel.: {resItem.phone}
                          {resItem.notes ? ` · ${resItem.notes}` : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Menu Item Photos */}
              <div>
                <h3
                  className="text-xs font-bold tracking-wider uppercase"
                  style={{ color: 'var(--brand-primary)' }}
                >
                  Fotografias do Menu
                </h3>
                <div className="mt-3 space-y-3">
                  {MENU_ITEMS.map((item) => {
                    const slotId = `menu:${item.id}`;
                    const currentUrl = getOptionalPhotoUrl(slotId, item.image);
                    return (
                      <div
                        key={slotId}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#542C39]/12 bg-white p-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-black/5">
                            {currentUrl ? (
                              <SafeImage
                                src={currentUrl}
                                fallbackSrc={item.image}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[11px] font-medium text-[#4E3A41]">
                                Sem foto
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#231419]">
                              {item.name}
                            </p>
                            <p className="line-clamp-1 text-xs text-[#4E3A41]">
                              {item.categoryLabel}
                            </p>
                          </div>
                        </div>
                        <ManagerPhotoAction
                          slotId={slotId}
                          label={item.name}
                          compact
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
