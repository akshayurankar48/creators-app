"use client";

import { useCallback, useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { PriceRow, Pricing } from "@/db/schema/app";
import { FieldError } from "@/components/ui/field-error";
import { cn } from "@/lib/cn";
import {
  BookingPagePill,
  Card,
  CardText,
  CardTitle,
  Checkbox,
  InfoBar,
  PageFrame,
  SaveButton,
  Toast,
  UnsavedDialog,
} from "@/features/availability/shared/ui";
import { useUnsavedGuard } from "@/features/availability/shared/use-unsaved-guard";
import { savePricing } from "./actions";
import { formatPrice, normalizePricing, parsePrice, pricingEqual, pricingErrors } from "./logic";

type Kind = "video" | "voice";

export function PricingEditor({ initial, username }: { initial: Pricing; username: string }) {
  const router = useRouter();
  const start = normalizePricing(initial);
  const [baseline, setBaseline] = useState(start);
  const [form, setForm] = useState(start);
  const [showErrors, setShowErrors] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState(false);
  const [saving, startSaving] = useTransition();
  const dirty = !pricingEqual(form, baseline);
  const guard = useUnsavedGuard(dirty);
  const errors = showErrors ? pricingErrors(form) : {};
  const clearToast = useCallback(() => setToast(false), []);

  const setRow = (kind: Kind, duration: number, patch: Partial<PriceRow>) => {
    setError(null);
    setForm((f) => ({ ...f, [kind]: f[kind].map((r) => (r.duration === duration ? { ...r, ...patch } : r)) }));
  };

  function save(after?: () => void) {
    if (Object.keys(pricingErrors(form)).length) {
      setShowErrors(true);
      guard.clear();
      return;
    }
    const snapshot = form;
    startSaving(async () => {
      let res: Awaited<ReturnType<typeof savePricing>>;
      try {
        res = await savePricing(snapshot);
      } catch {
        res = { ok: false, error: "Couldn’t save. Check your connection and try again." };
      }
      if (!res.ok) {
        setError(res.error);
        guard.clear();
        return;
      }
      setBaseline(snapshot);
      setShowErrors(false);
      if (after) after();
      else setToast(true);
    });
  }

  const pending = guard.pending;
  const switching = pending?.startsWith("/bookings/availability") ?? false;

  return (
    <PageFrame
      tab="pricing"
      actions={<SaveButton label="Save pricing" dirty={dirty} saving={saving} onClick={() => save()} />}
    >
      {error ? <FieldError className="-mt-2 mb-4">{error}</FieldError> : null}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
        <div className="flex flex-col gap-6">
          <CallPricesCard
            kind="video"
            title="Video calls"
            text="What fans pay for a video call with you. Untick a length you don’t offer."
            rows={form.video}
            errors={errors}
            onRow={setRow}
          >
            <div className="mt-4">
              <InfoBar>
                Changes to your prices only apply to new bookings — calls already booked keep their price.
              </InfoBar>
            </div>
          </CallPricesCard>
          <CallPricesCard
            kind="voice"
            title="Voice calls"
            text="What fans pay for a voice call with you."
            rows={form.voice}
            errors={errors}
            onRow={setRow}
          />
        </div>
        <Card aria-labelledby="brand-title" className="px-5 pt-[20px] pb-5">
          <CardTitle id="brand-title" className="text-[15px] leading-5">
            Brand calls
          </CardTitle>
          <CardText className="mt-[14px] text-[11.5px] leading-4">
            The lowest offer a brand can send you for a collab call.
          </CardText>
          <div className="mt-[14px] flex items-start justify-between gap-3">
            <span className="mt-1.5 text-[13px] leading-5 text-heading">Minimum price</span>
            <PriceField
              label="Brand calls minimum price"
              value={form.brandMin}
              error={errors.brandMin}
              onChange={(brandMin) => {
                setError(null);
                setForm((f) => ({ ...f, brandMin }));
              }}
              align="end"
            />
          </div>
        </Card>
      </div>

      <UnsavedDialog
        open={!!pending}
        title="Save changes to pricing?"
        body={
          switching
            ? "You changed your prices. Save them before you switch to Availability, or they’ll be lost."
            : "You changed your prices. If you leave now, these changes won’t be saved."
        }
        saveLabel={switching ? "Save pricing" : "Save and leave"}
        stayLabel={switching ? "Stay on Pricing" : "Keep editing"}
        saving={saving}
        onStay={guard.clear}
        onDiscard={() => {
          const to = pending!;
          setForm(baseline);
          guard.clear();
          router.push(to);
        }}
        onSave={() => {
          const to = pending!;
          save(() => {
            guard.clear();
            router.push(to);
          });
        }}
      />
      <Toast
        message={
          toast ? (
            <>
              Pricing saved <span aria-hidden>·</span> Your booked calls keep their price
            </>
          ) : null
        }
        onDone={clearToast}
      />
      <BookingPagePill username={username} hidden={toast} />
    </PageFrame>
  );
}

function CallPricesCard({
  kind,
  title,
  text,
  rows,
  errors,
  onRow,
  children,
}: {
  kind: Kind;
  title: string;
  text: string;
  rows: PriceRow[];
  errors: Record<string, string>;
  onRow: (kind: Kind, duration: number, patch: Partial<PriceRow>) => void;
  children?: React.ReactNode;
}) {
  const titleId = useId();
  return (
    <Card aria-labelledby={titleId} className="px-5 pt-[22px] pb-6 sm:px-6">
      <CardTitle id={titleId} className="text-[16.5px]">
        {title}
      </CardTitle>
      <CardText className="mt-[3px] text-[12.5px] tracking-[-0.005em]">{text}</CardText>
      <ul className="mt-[15px]">
        {rows.map((r) => (
          <PriceRowItem
            key={r.duration}
            kind={kind}
            title={title}
            row={r}
            error={errors[`${kind}-${r.duration}`]}
            onChange={(patch) => onRow(kind, r.duration, patch)}
          />
        ))}
      </ul>
      {children}
    </Card>
  );
}

function PriceRowItem({
  kind,
  title,
  row,
  error,
  onChange,
}: {
  kind: Kind;
  title: string;
  row: PriceRow;
  error?: string;
  onChange: (patch: Partial<PriceRow>) => void;
}) {
  const labelId = useId();
  return (
    <li
      aria-labelledby={labelId}
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 border-b border-line pt-[13px] pb-3 last:border-b-0 sm:grid-cols-[136px_minmax(0,1fr)] sm:gap-x-4"
    >
      <div className="flex min-w-0 items-center gap-4">
        <Checkbox
          checked={row.enabled}
          onCheckedChange={(enabled) => onChange({ enabled })}
          aria-label={`Offer ${row.duration} min ${kind} calls`}
        />
        <span
          id={labelId}
          className={cn("text-[13.5px] leading-5", row.enabled ? "font-semibold text-ink" : "font-medium text-subtle")}
        >
          {row.duration} min
        </span>
      </div>
      <div className="min-w-0">
        {row.enabled ? (
          <PriceField
            label={`${title}, ${row.duration} min price`}
            value={row.price}
            error={error}
            onChange={(price) => onChange({ price })}
          />
        ) : (
          <span className="flex min-h-5 items-center text-[13px] leading-5 text-subtle">Unavailable</span>
        )}
      </div>
    </li>
  );
}

function PriceField({
  label,
  value,
  error,
  onChange,
  align = "start",
}: {
  label: string;
  value: number;
  error?: string;
  onChange: (v: number) => void;
  align?: "start" | "end";
}) {
  const errorId = useId();
  return (
    <div className={cn("flex flex-col gap-1.5", align === "end" ? "items-end" : "items-start")}>
      <label
        className={cn(
          "flex h-8 w-[120px] items-center gap-1.5 rounded-lg border border-[#d8d5cf] bg-white px-3 text-[13.5px] leading-5 text-ink transition-[border-color,box-shadow]",
          "focus-within:border-heading focus-within:shadow-[0_0_0_3px_rgb(53_50_65_/_0.08)]",
          error && "border-danger focus-within:border-danger",
        )}
      >
        <span aria-hidden className="text-body">
          ₹
        </span>
        <input
          aria-label={label}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          inputMode="numeric"
          autoComplete="off"
          value={value ? formatPrice(value) : ""}
          onChange={(e) => onChange(parsePrice(e.target.value) ?? 0)}
          className="h-full min-w-0 flex-1 bg-transparent tracking-[-0.005em] outline-none"
        />
      </label>
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
    </div>
  );
}
