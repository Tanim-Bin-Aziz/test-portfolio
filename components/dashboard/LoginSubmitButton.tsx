"use client";

import { Loader2 } from "lucide-react";
import { useFormStatus } from "react-dom";

export default function LoginSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#e7a08b] px-4 py-2.5 text-sm font-semibold text-bg transition-colors hover:bg-[#e7a08b]/85 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {pending ? (
        <>
          <Loader2 className="size-4 animate-spin" aria-hidden />
          <span role="status">Logging in…</span>
        </>
      ) : (
        "Sign In"
      )}
    </button>
  );
}
