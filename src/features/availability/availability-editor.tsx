"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { WeeklyHours } from "@/db/schema/app";
import { FieldError } from "@/components/ui/field-error";
import { saveAvailability, type AvailabilityInput } from "./actions";
import { validateWeek, weeksEqual } from "./hours";
import {
  BOOK_AHEAD_OPTIONS,
  bookAheadLabel,
  BREAK_OPTIONS,
  breakLabel,
  gmtOffset,
  NOTICE_OPTIONS,
  noticeLabel,
  RECOMMENDED_RULES,
  TIMEZONES,
  timezoneLabel,
} from "./options";
import type { AvailabilityData } from "./queries";
import {
  BookingPagePill,
  Card,
  CardText,
  CardTitle,
  PageFrame,
  PillSelect,
  SaveButton,
  TimezoneSelect,
  Toast,
  UnsavedDialog,
} from "./shared/ui";
import { useUnsavedGuard } from "./shared/use-unsaved-guard";
import { UnavailableDaysCard } from "./unavailable-days";
import { WeeklyHoursCard } from "./weekly-hours";

type Form = Omit<AvailabilityInput, "weekly"> & { weekly: WeeklyHours };

const sameForm = (a: Form, b: Form) =>
  a.timezone === b.timezone &&
  a.breakMinutes === b.breakMinutes &&
  a.noticeHours === b.noticeHours &&
  a.bookAheadDays === b.bookAheadDays &&
  weeksEqual(a.weekly, b.weekly);

export function AvailabilityEditor({ data, username }: { data: AvailabilityData; username: string }) {
  const router = useRouter();
  const initial: Form = {
    timezone: data.timezone,
    weekly: data.weekly,
    breakMinutes: data.breakMinutes,
    noticeHours: data.noticeHours,
    bookAheadDays: data.bookAheadDays,
  };
  const [baseline, setBaseline] = useState(initial);
  const [form, setForm] = useState(initial);
  const [saving, startSaving] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  // A creator who has never saved can save the suggested defaults straight away.
  const [savedOnce, setSavedOnce] = useState(data.saved);
  const dirty = !savedOnce || !sameForm(form, baseline);
  const guard = useUnsavedGuard(dirty);
  const clearToast = useCallback(() => setToast(null), []);

  const tzOptions = useMemo(
    () => TIMEZONES.map((t) => ({ value: t.id, label: timezoneLabel(t.id), hint: gmtOffset(t.id) })),
    [],
  );

  const update = (patch: Partial<Form>) => {
    setError(null);
    setForm((f) => ({ ...f, ...patch }));
  };

  function save(after?: () => void) {
    const invalid = validateWeek(form.weekly);
    if (invalid) {
      setError(invalid);
      guard.clear();
      return;
    }
    const snapshot = form;
    startSaving(async () => {
      let res: Awaited<ReturnType<typeof saveAvailability>>;
      try {
        res = await saveAvailability(snapshot);
      } catch {
        res = { ok: false, error: "Couldn’t save. Check your connection and try again." };
      }
      if (!res.ok) {
        setError(res.error);
        guard.clear();
        return;
      }
      setBaseline(snapshot);
      setSavedOnce(true);
      if (after) after();
      else setToast("saved");
    });
  }

  const pending = guard.pending;
  const switching = pending?.startsWith("/bookings/pricing") ?? false;
  const weeklyChanged = !weeksEqual(form.weekly, baseline.weekly);
  const what = weeklyChanged ? "your weekly hours" : "your availability";

  return (
    <PageFrame
      tab="availability"
      actions={
        <>
          <TimezoneSelect
            value={form.timezone}
            options={tzOptions}
            triggerLabel={timezoneLabel(form.timezone)}
            onChange={(timezone) => update({ timezone })}
          />
          <SaveButton label="Save availability" dirty={dirty} saving={saving} onClick={() => save()} />
        </>
      }
    >
      {error ? (
        <FieldError className="-mt-2 mb-4" id="availability-error">
          {error}
        </FieldError>
      ) : null}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
        <WeeklyHoursCard week={form.weekly} onChange={(weekly) => update({ weekly })} />
        <div className="grid gap-4 md:grid-cols-2 md:items-start xl:flex xl:flex-col xl:items-stretch">
          <UnavailableDaysCard
            ranges={data.unavailable}
            calls={data.bookedCalls}
            today={data.today}
            timezone={baseline.timezone}
          />
          <BookingRulesCard form={form} onChange={update} />
          <BarterCard />
        </div>
      </div>

      <UnsavedDialog
        open={!!pending}
        title="Save changes to availability?"
        body={
          switching
            ? `You changed ${what}. Save them before you switch to Pricing, or they’ll be lost.`
            : `You changed ${what}. If you leave now, these changes won’t be saved.`
        }
        saveLabel={switching ? "Save availability" : "Save and leave"}
        stayLabel={switching ? "Stay on Availability" : "Keep editing"}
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
        message={toast ? (
          <>
            Availability saved <span aria-hidden>·</span> Your booked calls stay as they are
          </>
        ) : null}
        onDone={clearToast}
      />
      <BookingPagePill username={username} hidden={!!toast} />
    </PageFrame>
  );
}

function BookingRulesCard({ form, onChange }: { form: Form; onChange: (p: Partial<Form>) => void }) {
  const rows = [
    {
      label: "Break between calls",
      value: form.breakMinutes,
      options: BREAK_OPTIONS.map((v) => ({ value: v, label: breakLabel(v) })),
      set: (v: number) => onChange({ breakMinutes: v }),
    },
    {
      label: "Notice before a booking",
      value: form.noticeHours,
      options: NOTICE_OPTIONS.map((v) => ({ value: v, label: noticeLabel(v) })),
      set: (v: number) => onChange({ noticeHours: v }),
    },
    {
      label: "Book up to",
      value: form.bookAheadDays,
      options: BOOK_AHEAD_OPTIONS.map((v) => ({ value: v, label: bookAheadLabel(v) })),
      set: (v: number) => onChange({ bookAheadDays: v }),
    },
  ];
  return (
    <Card aria-labelledby="rules-title" className="px-5 pt-[20px] pb-[19px]">
      <CardTitle id="rules-title" className="text-[15px] leading-5">
        Booking rules
      </CardTitle>
      <CardText className="mt-[14px] text-[11.5px] leading-4">Recommended settings — most creators keep these.</CardText>
      <div className="mt-[14px] flex flex-col gap-[15px]">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-3">
            <span className="text-[13px] leading-5 text-heading">{r.label}</span>
            <PillSelect label={r.label} value={r.value} options={r.options} onChange={r.set} />
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange({ ...RECOMMENDED_RULES })}
        className="-ml-1 mt-[14px] rounded px-1 text-xs leading-4 font-semibold text-ink hover:underline"
      >
        Reset to recommended
      </button>
    </Card>
  );
}

function BarterCard() {
  return (
    <Card aria-labelledby="barter-title" className="px-5 pt-[21px] pb-5">
      <CardTitle id="barter-title" className="text-[15px] leading-5">
        Barter collaborations
      </CardTitle>
      <CardText className="mt-[10px] text-[11.5px] leading-4">
        Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower
        count.
      </CardText>
      <p className="mt-[11px] flex items-start gap-2.5 text-[13px] leading-[18px] font-semibold text-ink">
        <span aria-hidden className="mt-[5px] size-2 shrink-0 rounded-full bg-ink" />
        <span>Available to you — under 10,000 Instagram followers</span>
      </p>
      <CardText className="mt-[11px] text-[11.5px] leading-4">
        AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.
      </CardText>
    </Card>
  );
}
