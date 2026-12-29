"use client";
import { useState } from "react";
import { Copy, Check } from "lucide-react";

type Props = { text: string; label: string; done: string; failed: string; className?: string };

export function CopyButton({ text, label, done, failed, className = "btn btn-primary" }: Props) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      setState("failed");
    }
  };
  return (
    <span className="js-only copy">
      <button type="button" className={className} onClick={copy}>
        {state === "done" ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
        {label}
      </button>
      <span role="status" className="copy-status">
        {state === "done" ? done : state === "failed" ? failed : ""}
      </span>
    </span>
  );
}
