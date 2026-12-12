"use client";
import { useState } from "react";
export default function CopyEmail({ email }: { email: string }) {
  const [state, update] = useState("Copy");
  return (
    <div className="copyLine">
      <a href={"mailto:" + email}>{email}</a>
      <button
        aria-live="polite"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            update("Copied ✓");
          } catch {
            const r = document.createRange();
            r.selectNodeContents(document.querySelector(".copyLine a")!);
            window.getSelection()?.removeAllRanges();
            window.getSelection()?.addRange(r);
            update("Selected");
          }
          window.setTimeout(() => update("Copy"), 2400);
        }}
      >
        {state}
      </button>
    </div>
  );
}
