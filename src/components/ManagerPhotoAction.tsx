import { ChangeEvent, useRef } from 'react';
import { Camera, Loader2, RotateCcw } from 'lucide-react';
import { useManager } from '../context/ManagerContext';

interface ManagerPhotoActionProps {
  slotId: string;
  label: string;
  compact?: boolean;
}

export function ManagerPhotoAction({
  slotId,
  label,
  compact = false,
}: ManagerPhotoActionProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { isManager, uploadingSlot, isCustomPhoto, uploadPhoto, resetPhoto } =
    useManager();

  if (!isManager) return null;

  const isUploading = uploadingSlot === slotId;
  const hasCustom = isCustomPhoto(slotId);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      await uploadPhoto(slotId, file);
    } catch {
      // Error surfaced via ManagerContext
    }
  };

  return (
    <div className="flex items-center gap-1.5">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
        aria-label={`Selecionar nova foto para ${label}`}
      />
      <button
        type="button"
        disabled={isUploading}
        onClick={(e) => {
          e.stopPropagation();
          inputRef.current?.click();
        }}
        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--brand-primary-dark)]/90 px-3 py-1.5 text-xs font-semibold text-white shadow-sm backdrop-blur-xs transition-colors hover:bg-[var(--brand-accent)] disabled:opacity-60 whitespace-nowrap shrink-0"
      >
        {isUploading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>{compact ? 'Trocar' : 'Trocar foto'}</span>
      </button>

      {hasCustom && (
        <button
          type="button"
          disabled={isUploading}
          onClick={(e) => {
            e.stopPropagation();
            void resetPhoto(slotId);
          }}
          title={`Restaurar foto original de ${label}`}
          aria-label={`Restaurar foto original de ${label}`}
          className="inline-flex min-h-[36px] items-center justify-center rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-[#111827] shadow-sm transition-colors hover:bg-[var(--brand-tint-primary)] disabled:opacity-60"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
