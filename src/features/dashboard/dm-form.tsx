"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { TextField } from "@/components/ui/text-field";
import { saveDmAutomation } from "./actions";

export function DmForm({
  initial,
  bookingLink,
}: {
  initial: { enabled: boolean; keyword: string; reply: string };
  bookingLink: string;
}) {
  const [form, setForm] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const res = await saveDmAutomation(form);
      if (!res.ok) return setError(res.error);
      setSaved(form);
      setStatus("Saved. New DMs with your keyword get this reply.");
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <label className="flex items-start justify-between gap-4 rounded-[12px] bg-[#f5f6f9] px-4 py-3.5">
        <span>
          <span className="block text-sm leading-5 font-semibold text-ink">Auto-reply to DMs</span>
          <span className="mt-0.5 block text-[13px] leading-5 text-body">
            When a DM contains your keyword, reply with your booking link.
          </span>
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={form.enabled}
          onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className="relative mt-0.5 h-6 w-10 shrink-0 rounded-full bg-[#d0cecb] transition-colors duration-150 peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform after:duration-150 peer-checked:after:translate-x-4"
        />
      </label>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="dm-keyword" className="text-[13px] leading-4 font-medium text-body">
          Keyword
        </label>
        <TextField id="dm-keyword" value={form.keyword} onChange={(e) => setForm({ ...form, keyword: e.target.value })} maxLength={30} />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="dm-reply" className="text-[13px] leading-4 font-medium text-body">
          Reply
        </label>
        <textarea
          id="dm-reply"
          rows={4}
          maxLength={500}
          value={form.reply}
          onChange={(e) => setForm({ ...form, reply: e.target.value })}
          className="w-full resize-y rounded-md border border-line bg-white px-4 py-3 text-base leading-6 text-heading outline-none focus:border-heading focus:shadow-[0_0_0_3px_rgb(53_50_65_/_0.08)]"
        />
        <p className="text-[13px] leading-5 text-muted">
          Your link is added at the end: <span className="font-medium text-heading">{bookingLink}</span>
        </p>
      </div>

      {error ? <FieldError>{error}</FieldError> : null}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="md" disabled={!dirty} loading={pending}>
          Save changes
        </Button>
        <p aria-live="polite" className="text-[13px] leading-5 text-success">
          {!dirty ? status : null}
        </p>
      </div>
    </form>
  );
}
