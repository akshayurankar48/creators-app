"use client";

import { useEffect, useId, useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/cn";
import { checkUsername, saveProfile } from "./actions";
import { CropDialog, type CropDialogState } from "./crop-dialog";
import { loadImage } from "./crop-image";
import { checkPhotoFile, normalizeUsername, usernameSchema } from "./schema";

export type ProfileDefaults = { firstName: string; lastName: string; username: string; avatarUrl: string | null };

type PhotoError = "required" | "too-large" | "bad-type" | null;

const PHOTO_ERRORS: Record<Exclude<PhotoError, null>, string> = {
  required: "A profile photo is required",
  "too-large": "This file is too large. Please use a PNG or JPG under 5MB.",
  "bad-type": "This file type isn't supported. Please use a PNG or JPG under 5MB.",
};

/** 3f Complete your profile (PRO-001 / PRO-002 and their error states). */
export function ProfileForm({ defaults }: { defaults: ProfileDefaults }) {
  const router = useRouter();
  const ids = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const avatarBtnRef = useRef<HTMLButtonElement>(null);

  const [firstName, setFirstName] = useState(defaults.firstName);
  const [lastName, setLastName] = useState(defaults.lastName);
  const [username, setUsername] = useState(defaults.username);
  const [avatar, setAvatar] = useState<string | null>(defaults.avatarUrl);
  const [photoError, setPhotoError] = useState<PhotoError>(null);
  const [dialog, setDialog] = useState<CropDialogState>(null);
  const [fieldErrors, setFieldErrors] = useState<{ firstName?: string; lastName?: string; username?: string }>({});
  /** Server verdict for a specific username (live check or submit). */
  const [taken, setTaken] = useState<{ username: string; suggestions: string[] } | null>(null);
  const [touchedUsername, setTouchedUsername] = useState(false);
  const [pending, startTransition] = useTransition();

  // Object URL of the file being cropped; revoked when replaced/closed.
  const objectUrl = useRef<string | null>(null);
  const releaseObjectUrl = () => {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = null;
  };
  useEffect(() => releaseObjectUrl, []);

  const usernameFormat = usernameSchema.safeParse(username);
  const formatError = touchedUsername && username.length > 0 && !usernameFormat.success ? usernameFormat.error.issues[0]?.message : undefined;
  const takenHere = taken && taken.username === username ? taken : null;
  const usernameError = formatError ?? (takenHere ? "This username is already taken." : fieldErrors.username);

  // Live availability check (debounced) so "This username is already taken." shows while typing.
  useEffect(() => {
    if (!usernameFormat.success || username === defaults.username) return;
    const handle = setTimeout(async () => {
      try {
        const res = await checkUsername(username, firstName, lastName);
        setTaken((prev) => (res.available ? (prev?.username === username ? null : prev) : { username, suggestions: res.suggestions }));
      } catch {
        // Offline: the submit re-checks.
      }
    }, 350);
    return () => clearTimeout(handle);
    // firstName/lastName only shape suggestions; re-check on username changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  const filled = firstName.trim() !== "" && lastName.trim() !== "" && username.trim() !== "";
  const blockedByPhoto = !avatar && photoError !== null;

  function pickFile() {
    fileRef.current?.click();
  }

  async function onFile(file: File | undefined) {
    if (fileRef.current) fileRef.current.value = "";
    if (!file) return;
    const check = checkPhotoFile(file);
    if (check !== "ok") {
      setPhotoError(check);
      return;
    }
    releaseObjectUrl();
    const url = URL.createObjectURL(file);
    objectUrl.current = url;
    try {
      await loadImage(url); // fails for corrupt/undecodable files → "Upload failed"
      setDialog({ mode: "crop", src: url });
    } catch {
      setDialog({ mode: "failed", retry: "pick" });
    }
  }

  function submit(e?: FormEvent) {
    e?.preventDefault();
    if (!avatar) {
      setPhotoError("required");
      avatarBtnRef.current?.focus();
      return;
    }
    setTouchedUsername(true);
    if (!usernameFormat.success) return;
    startTransition(async () => {
      try {
        const res = await saveProfile({ firstName, lastName, username, avatarUrl: avatar });
        if (res.ok) {
          router.push("/onboarding/website");
          return;
        }
        setFieldErrors(res.fieldErrors);
        if (res.fieldErrors.avatarUrl) setPhotoError("required");
        if (res.suggestions) setTaken({ username, suggestions: res.suggestions });
      } catch {
        setDialog({ mode: "failed", retry: "save" });
      }
    });
  }

  function closeDialog() {
    setDialog(null);
    releaseObjectUrl();
  }

  const photoErrorId = `${ids}-photo-error`;
  const usernameErrorId = `${ids}-username-error`;

  return (
    <div className="w-full max-w-[440px] animate-pop-in font-inter sm:-mt-[29px]">
      <form
        onSubmit={submit}
        noValidate
        className="flex flex-col items-center gap-6 rounded-2xl border border-line bg-white px-5 py-8 shadow-[0_4px_16px_rgb(0_0_0_/_0.06)] sm:px-10 sm:py-12"
      >
        <h1 className="text-center text-[28px] leading-[34px] font-bold text-heading">Complete your profile</h1>
        <p className="text-center text-sm leading-[17px] text-body">This is how fans will see you.</p>

        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          data-testid="photo-input"
          onChange={(e) => onFile(e.target.files?.[0])}
        />

        {avatar ? (
          <div className="flex flex-col items-center gap-[11px]">
            <button
              ref={avatarBtnRef}
              type="button"
              onClick={pickFile}
              aria-label="Replace profile photo"
              className="size-[85px] overflow-hidden rounded-full"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- data URL from the cropper */}
              <img src={avatar} alt="Your profile photo" className="size-full object-cover" />
            </button>
            <button
              type="button"
              onClick={pickFile}
              className="text-[13px] leading-4 text-body underline decoration-[#C3C3C7] underline-offset-[3px] hover:text-heading"
            >
              Replace Photo
            </button>
          </div>
        ) : (
          <button
            ref={avatarBtnRef}
            type="button"
            onClick={pickFile}
            aria-label="Upload profile photo"
            aria-describedby={photoError ? photoErrorId : undefined}
            className="group relative size-[90px] shrink-0 rounded-full"
          >
            <span
              className={cn(
                "grid size-full place-items-center rounded-full bg-[#D9D9D9] transition-colors group-hover:bg-[#d0d0d0]",
                photoError && "border-2 border-[#E5484D]",
              )}
            >
              <PersonIcon />
            </span>
            <span className="absolute right-0 bottom-0 grid size-[22px] place-items-center rounded-full bg-heading text-white">
              <svg viewBox="0 0 10 10" className="size-2" aria-hidden>
                <path d="M5 1v8M1 5h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
          </button>
        )}

        {photoError && !avatar ? (
          <p
            id={photoErrorId}
            role="alert"
            className="-my-0.5 flex items-center justify-center gap-2 text-center text-xs leading-[15px] text-[#9C2226]"
          >
            <TriangleAlert
              className={cn("size-3.5 shrink-0", photoError === "required" ? "text-[#E5484D]" : "text-heading")}
              strokeWidth={1.75}
              aria-hidden
            />
            <span>{PHOTO_ERRORS[photoError]}</span>
          </p>
        ) : null}

        <div className="grid w-full grid-cols-1 gap-x-3 gap-y-6 min-[400px]:grid-cols-2">
          <Field label="First Name" htmlFor={`${ids}-first`} error={fieldErrors.firstName} errorId={`${ids}-first-error`}>
            <TextField
              id={`${ids}-first`}
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                setFieldErrors((f) => ({ ...f, firstName: undefined }));
              }}
              placeholder="First name"
              autoComplete="given-name"
              invalid={Boolean(fieldErrors.firstName)}
              aria-describedby={fieldErrors.firstName ? `${ids}-first-error` : undefined}
              className="px-[15px]"
              inputClassName="font-inter"
            />
          </Field>
          <Field label="Last Name" htmlFor={`${ids}-last`} error={fieldErrors.lastName} errorId={`${ids}-last-error`}>
            <TextField
              id={`${ids}-last`}
              value={lastName}
              onChange={(e) => {
                setLastName(e.target.value);
                setFieldErrors((f) => ({ ...f, lastName: undefined }));
              }}
              placeholder="Last name"
              autoComplete="family-name"
              invalid={Boolean(fieldErrors.lastName)}
              aria-describedby={fieldErrors.lastName ? `${ids}-last-error` : undefined}
              className="px-[15px]"
              inputClassName="font-inter"
            />
          </Field>
        </div>

        <div className="flex w-full flex-col gap-1.5">
          <label htmlFor={`${ids}-username`} className="text-[13px] leading-4 font-medium text-body">
            Username
          </label>
          <TextField
            id={`${ids}-username`}
            value={username}
            onChange={(e) => {
              setUsername(normalizeUsername(e.target.value));
              setFieldErrors((f) => ({ ...f, username: undefined }));
            }}
            onBlur={() => setTouchedUsername(true)}
            placeholder="Choose a username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={30}
            invalid={Boolean(usernameError)}
            aria-describedby={usernameError ? usernameErrorId : undefined}
            className={cn("px-[15px]", usernameError && "border-[1.5px] border-danger px-[14.5px]")}
            inputClassName="font-inter"
          />
          {usernameError ? (
            <p id={usernameErrorId} role="alert" className="mt-px flex items-center gap-1.5 text-xs leading-[15px] text-danger">
              <TriangleAlert className="size-3.5 shrink-0 text-heading" strokeWidth={1.75} aria-hidden />
              <span>{usernameError}</span>
            </p>
          ) : null}
          {takenHere && takenHere.suggestions.length > 0 ? (
            <div className="-mt-1 flex flex-wrap items-start gap-x-2 gap-y-2">
              <span className="pt-[3px] text-xs leading-[15px] text-muted">Try:</span>
              <ul className="flex flex-wrap gap-x-2 gap-y-2" aria-label="Available usernames">
                {takenHere.suggestions.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      onClick={() => {
                        setUsername(s);
                        setTaken(null);
                        setFieldErrors((f) => ({ ...f, username: undefined }));
                      }}
                      className="h-[22px] rounded-full bg-[#F2F2F5] px-2.5 text-xs leading-[22px] text-[#252529] transition-colors hover:bg-[#e6e6ea]"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <p className="max-w-full truncate text-center text-xs leading-[15px] text-muted" aria-live="polite">
          creators.app/{username || "username"}
        </p>

        <Button
          type="submit"
          block
          variant={avatar ? "brand" : "primary"}
          loading={pending}
          disabled={!filled || blockedByPhoto}
          className={cn("font-medium", blockedByPhoto && filled && "disabled:bg-[#8A8A94] disabled:text-white")}
        >
          Continue
        </Button>
      </form>

      <CropDialog
        state={dialog}
        onClose={closeDialog}
        onSaved={(url) => {
          setAvatar(url);
          setPhotoError(null);
          closeDialog();
        }}
        onFailed={() => setDialog({ mode: "failed", retry: "pick" })}
        onRetry={() => {
          if (dialog?.mode === "failed" && dialog.retry === "save") {
            setDialog(null);
            submit();
          } else {
            closeDialog();
            pickFile();
          }
        }}
      />
    </div>
  );
}

function Field({
  label,
  htmlFor,
  error,
  errorId,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  errorId: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-[13px] leading-4 font-medium text-body">
        {label}
      </label>
      {children}
      {error ? (
        <p id={errorId} role="alert" className="flex items-center gap-1.5 text-xs leading-[15px] text-danger">
          <TriangleAlert className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

/** Wireframe "user-01" glyph: head + flat-bottomed shoulders, #808080. */
function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-[45px]" fill="none" stroke="#808080" strokeWidth="2" aria-hidden>
      <circle cx="11.9" cy="7.4" r="4.5" />
      <path d="M4.8 20.9v-2.3a4.4 4.4 0 0 1 4.4-4.4h5.4a4.4 4.4 0 0 1 4.4 4.4v2.3Z" strokeLinejoin="round" />
    </svg>
  );
}
