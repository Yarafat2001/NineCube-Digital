import React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Popover from "@radix-ui/react-popover";
import { HelpCircle, X } from "lucide-react";

export function CubeMark({
  size = 30,
  darkPanel = false,
  className = ""
}: {
  size?: number;
  darkPanel?: boolean;
  className?: string;
}) {
  const faceFill = darkPanel ? "#3D3739" : "#231F20";
  return (
    <svg
      width={size}
      height={size}
      viewBox="-5 0 410 410"
      shapeRendering="geometricPrecision"
      aria-hidden="true"
      className={`shrink-0 ${className}`.trim()}
    >
      <path
        fillRule="evenodd"
        fill="#F59626"
        d="M36 98 L200 14 L358 114 L350 298 L318 314 L320 150 L206 210 Z M120 96 L198 58 L274 104 L204 140 Z"
      />
      <path fill={faceFill} d="M36 120 L196 218 L196 396 L36 296 Z" />
      <path fill={faceFill} d="M210 232 L308 182 L308 340 L210 396 Z" />
    </svg>
  );
}

export function ModalDialog({
  open,
  onOpenChange,
  title,
  description,
  wide = false,
  children
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="nc-print-overlay no-print fixed inset-0 z-50 bg-[#141112]/45 backdrop-blur-[4px]" />
        <Dialog.Content
          className={`nc-glass-light nc-card-pad fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[calc(100vw-1.25rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl focus:outline-none sm:w-[calc(100vw-2rem)] ${
            wide ? "max-w-[920px]" : "max-w-[640px]"
          }`}
        >
          <div className="nc-modal-chrome mb-4 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <Dialog.Title className="font-display nc-card-title text-[#1E1B1C]">
                {title}
              </Dialog.Title>
              {description && (
                <Dialog.Description className="nc-text-sm mt-1 text-[#55514F]">
                  {description}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close dialog"
                className="nc-transition flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E3E0DB] bg-[#F7F5F2] text-[#55514F] hover:bg-[#EFECE7] hover:text-[#1E1B1C] sm:h-11 sm:w-11"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// Replaces CSS ::after tooltips that clipped table headers like CODE th
export function InfoPopover({ label, tip }: { label: string; tip: string }) {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1 border-b border-dotted border-[#F59626] font-medium text-inherit hover:text-[#A85F00]"
        >
          <span>{label}</span>
          <HelpCircle className="h-3.5 w-3.5 text-[#A85F00]" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          sideOffset={6}
          className="nc-glass-dark nc-text-xs z-50 max-w-[260px] rounded-xl px-3.5 py-2.5 leading-relaxed text-[#F3EFEA]"
        >
          {tip}
          <Popover.Arrow className="fill-[#141112]" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function PlainWordsCallout({
  text,
  onDismiss
}: {
  text: string;
  onDismiss: () => void;
}) {
  return (
    <div className="nc-text-sm mb-5 flex flex-col items-start justify-between gap-2.5 rounded-xl border border-[#F0DFC8] bg-[#FFFDF9] px-4 py-3 text-[#4B4846] sm:flex-row sm:items-center">
      <p className="m-0">
        <strong className="font-semibold text-[#141213]">In plain words: </strong>
        {text}
      </p>
      <button
        type="button"
        onClick={onDismiss}
        className="nc-transition nc-text-xs -my-1 flex min-h-10 shrink-0 items-center gap-1 self-end rounded-lg px-2.5 font-medium text-[#A85F00] hover:bg-[#FFF3E3] sm:self-auto"
      >
        <span>Got it</span>
        <X className="h-3.5 w-3.5" strokeWidth={1.5} />
      </button>
    </div>
  );
}
