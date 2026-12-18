"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { deletePost, schedulePost } from "./actions";

function defaultLocal() {
  const d = new Date(Date.now() + 24 * 3600_000);
  d.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, time: `${pad(d.getHours())}:00` };
}

export function PostComposer() {
  const [caption, setCaption] = useState("");
  const [audience, setAudience] = useState<"public" | "members">("public");
  const [{ date, time }, setWhen] = useState(defaultLocal);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const at = new Date(`${date}T${time}`);
    if (Number.isNaN(at.getTime())) return setError("Pick a date and time.");
    start(async () => {
      const res = await schedulePost({ caption, audience, scheduledAt: at.toISOString() });
      if (!res.ok) return setError(res.error);
      setCaption("");
    });
  }

  const field = "h-11 rounded-md border border-line bg-white px-3 text-sm text-heading outline-none focus:border-heading";
  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="post-caption" className="text-[13px] leading-4 font-medium text-body">
          Caption
        </label>
        <textarea
          id="post-caption"
          rows={4}
          maxLength={2200}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="What do you want to share?"
          className="w-full resize-y rounded-md border border-line bg-white px-4 py-3 text-base leading-6 text-heading outline-none placeholder:text-muted focus:border-heading focus:shadow-[0_0_0_3px_rgb(53_50_65_/_0.08)]"
        />
        <p className="text-right text-xs leading-4 text-muted tabular-nums">{caption.length} / 2200</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1.5 text-[13px] leading-4 font-medium text-body">
          Date
          <input type="date" value={date} onChange={(e) => setWhen((w) => ({ ...w, date: e.target.value }))} className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-[13px] leading-4 font-medium text-body">
          Time
          <input type="time" value={time} onChange={(e) => setWhen((w) => ({ ...w, time: e.target.value }))} className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-[13px] leading-4 font-medium text-body">
          Who can see it
          <select value={audience} onChange={(e) => setAudience(e.target.value as "public" | "members")} className={field}>
            <option value="public">Everyone</option>
            <option value="members">Members only</option>
          </select>
        </label>
      </div>
      {error ? <FieldError>{error}</FieldError> : null}
      <div>
        <Button type="submit" size="md" disabled={!caption.trim()} loading={pending}>
          Schedule post
        </Button>
      </div>
    </form>
  );
}

export function DeletePostButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      onClick={() => start(async () => void (await deletePost(id)))}
      disabled={pending}
      aria-label="Delete scheduled post"
      className="grid size-8 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-50"
    >
      <Trash2 className="size-4" strokeWidth={1.75} />
    </button>
  );
}
