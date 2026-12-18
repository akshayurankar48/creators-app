"use client";

import { AlertDialog } from "radix-ui";

type Props = {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
};

/** Small red confirm (cancel one call / cancel all upcoming calls, C49). */
export function ConfirmDialog({ open, title, body, confirmLabel, cancelLabel, onCancel, onConfirm }: Props) {
  return (
    <AlertDialog.Root open={open} onOpenChange={(o) => !o && onCancel()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="animate-fade-in fixed inset-0 z-[55] bg-black/40" />
        <AlertDialog.Content className="animate-pop-in fixed top-1/2 left-1/2 z-[56] w-[440px] max-w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 rounded-[20px] bg-white p-6 outline-none sm:p-7">
          <AlertDialog.Title className="text-xl leading-6 font-semibold text-ink">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm leading-5 text-body">{body}</AlertDialog.Description>
          <div className="mt-6 flex flex-wrap justify-end gap-2.5">
            <AlertDialog.Cancel className="h-[42px] rounded-[10px] border border-line bg-white px-[18px] text-sm leading-5 font-semibold text-ink hover:bg-soft">
              {cancelLabel}
            </AlertDialog.Cancel>
            <AlertDialog.Action
              onClick={onConfirm}
              className="h-[42px] rounded-[10px] bg-[#d94848] px-[18px] text-sm leading-5 font-semibold text-white hover:bg-[#c43d3d]"
            >
              {confirmLabel}
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
