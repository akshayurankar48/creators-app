"use client";

import { useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Dialog, Slider } from "radix-ui";
import { ImageIcon, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { cropToDataUrl } from "./crop-image";

export type CropDialogState = { mode: "crop"; src: string } | { mode: "failed"; retry: "pick" | "save" } | null;

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

/**
 * 3f "Crop your photo" (and its "Upload failed" variant): 440px card, r20, pad 32, gap 20,
 * shadow 0 12 40 rgba(0,0,0,.25) over a white 17% scrim.
 */
export function CropDialog({
  state,
  onClose,
  onSaved,
  onFailed,
  onRetry,
}: {
  state: CropDialogState;
  onClose: () => void;
  onSaved: (dataUrl: string) => void;
  onFailed: () => void;
  onRetry: () => void;
}) {
  return (
    <Dialog.Root open={state !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 animate-fade-in bg-white/[0.17]" />
        <Dialog.Content
          aria-describedby="crop-desc"
          tabIndex={-1}
          // Focus the dialog itself (not the crop area) so no focus ring sits on the photo.
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement | null)?.focus();
          }}
          className={cn(
            "fixed inset-0 z-50 flex animate-pop-in flex-col items-center gap-5 overflow-y-auto bg-white p-6 font-inter outline-none",
            "sm:inset-auto sm:top-[max(1rem,calc(50dvh-320px))] sm:left-1/2 sm:max-h-[calc(100dvh-2rem)] sm:w-[440px] sm:-translate-x-1/2 sm:rounded-[20px] sm:p-8 sm:shadow-[0_12px_40px_rgb(0_0_0_/_0.25)]",
          )}
        >
          {state?.mode === "crop" ? (
            <CropBody key={state.src} src={state.src} onCancel={onClose} onSaved={onSaved} onFailed={onFailed} />
          ) : state?.mode === "failed" ? (
            <FailedBody onCancel={onClose} onRetry={onRetry} />
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function CropBody({
  src,
  onCancel,
  onSaved,
  onFailed,
}: {
  src: string;
  onCancel: () => void;
  onSaved: (dataUrl: string) => void;
  onFailed: () => void;
}) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [area, setArea] = useState<Area | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!area) return;
    setSaving(true);
    try {
      onSaved(await cropToDataUrl(src, area));
    } catch {
      onFailed();
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Dialog.Title className="text-[22px] leading-[27px] font-bold text-heading">Crop your photo</Dialog.Title>
      <Dialog.Description id="crop-desc" className="text-center text-[13px] leading-4 text-body">
        For best results, use a PNG or JPG image at least 300 × 300px.
      </Dialog.Description>
      <div className="relative aspect-square w-full max-w-[376px] shrink-0 overflow-hidden rounded-xl bg-sand">
        <Cropper
          image={src}
          crop={crop}
          zoom={zoom}
          minZoom={MIN_ZOOM}
          maxZoom={MAX_ZOOM}
          aspect={1}
          cropShape="round"
          showGrid={false}
          objectFit="cover"
          cropSize={{ width: 280, height: 280 }}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, px) => setArea(px)}
          onMediaLoaded={() => undefined}
          mediaProps={{ onError: onFailed, alt: "" }}
          style={{
            cropAreaStyle: { border: "2px solid #fff", color: "rgb(0 0 0 / 0.3)" },
          }}
        />
      </div>
      <div className="flex h-5 w-full max-w-[376px] shrink-0 items-center gap-3.5">
        <ImageIcon className="size-4 shrink-0 text-heading" strokeWidth={1.5} aria-hidden />
        <Slider.Root
          className="relative flex h-5 flex-1 touch-none items-center select-none"
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          step={0.01}
          value={[zoom]}
          onValueChange={([v]) => setZoom(v)}
        >
          <Slider.Track className="relative h-1 grow rounded-full bg-line">
            <Slider.Range className="absolute h-full rounded-full" />
          </Slider.Track>
          <Slider.Thumb
            aria-label="Zoom"
            className="block size-[18px] rounded-full bg-[#d9d9d9] shadow-[0_1px_3px_rgb(0_0_0_/_0.15)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          />
        </Slider.Root>
        <ImageIcon className="size-5 shrink-0 text-heading" strokeWidth={1.5} aria-hidden />
      </div>
      <DialogButtons onCancel={onCancel} primary="Save Photo" onPrimary={save} loading={saving} disabled={!area} />
    </>
  );
}

function FailedBody({ onCancel, onRetry }: { onCancel: () => void; onRetry: () => void }) {
  return (
    <>
      <Dialog.Title className="text-[22px] leading-[27px] font-bold text-heading">Upload failed</Dialog.Title>
      <Dialog.Description id="crop-desc" className="text-center text-[13px] leading-4 text-body">
        Check your connection and try again.
      </Dialog.Description>
      <div
        role="alert"
        className="flex aspect-square w-full max-w-[376px] shrink-0 flex-col items-center justify-center gap-4 rounded-xl bg-sand"
      >
        <span className="grid size-14 place-items-center rounded-full bg-white">
          <TriangleAlert className="size-6 text-heading" strokeWidth={1.5} aria-hidden />
        </span>
        <span className="text-sm leading-[17px] font-medium text-heading">Upload failed</span>
      </div>
      <DialogButtons onCancel={onCancel} primary="Try Again" onPrimary={onRetry} />
    </>
  );
}

function DialogButtons({
  onCancel,
  primary,
  onPrimary,
  loading,
  disabled,
}: {
  onCancel: () => void;
  primary: string;
  onPrimary: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  return (
    <div className="grid w-full max-w-[376px] shrink-0 grid-cols-[158fr_206fr] items-center gap-3">
      <button
        type="button"
        onClick={onCancel}
        className="h-[45px] rounded-md text-sm leading-[17px] font-medium text-body transition-colors hover:bg-soft hover:text-heading"
      >
        Cancel
      </button>
      <Button type="button" onClick={onPrimary} loading={loading} disabled={disabled} className="font-medium">
        {primary}
      </Button>
    </div>
  );
}
