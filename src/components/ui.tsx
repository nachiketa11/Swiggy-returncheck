"use client";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";

const styles = {
  primary: "bg-brand text-night hover:bg-[#ff9238]",
  dark: "border border-white/25 text-white hover:bg-white/10",
  light: "border border-ink/20 bg-white text-ink hover:border-ink",
};

export function Button({ tone = "primary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: keyof typeof styles }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition active:scale-[0.98] disabled:opacity-60 ${styles[tone]} ${className}`}
      {...props}
    />
  );
}

export function VegMark({ veg }: { veg: boolean | null }) {
  if (veg === null) return null;
  const colour = veg ? "border-good" : "border-warn";
  return (
    <span role="img" aria-label={veg ? "Vegetarian" : "Non-vegetarian"} className={`inline-grid size-4 shrink-0 place-items-center rounded-[3px] border-[1.5px] bg-white ${colour}`}>
      <span className={`size-2 rounded-full ${veg ? "bg-good" : "bg-warn"}`} />
    </span>
  );
}

/** Bottom sheet on phones, centred dialog on larger screens. Sits below the demo clock so it stays usable. */
export function Sheet({ title, onClose, dark, children }: { title: string; onClose: () => void; dark?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close.current();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previous?.focus?.({ preventScroll: true });
    };
  }, []);
  return (
    <motion.div className="fixed inset-x-0 bottom-0 top-12 z-40 flex items-end justify-center bg-night/60 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose}>
      <motion.div
        ref={ref} tabIndex={-1} role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}
        className={`relative max-h-full w-full max-w-xl overflow-y-auto rounded-t-3xl outline-none sm:rounded-3xl ${dark ? "bg-ink text-white" : "bg-white"}`}
        initial={{ y: 60 }} animate={{ y: 0 }} exit={{ y: 60 }} transition={{ type: "spring", damping: 32, stiffness: 340 }}
      >
        <button type="button" aria-label="Close" onClick={onClose} className={`absolute right-3 top-3 z-10 grid size-11 place-items-center rounded-full ${dark ? "text-white hover:bg-white/10" : "hover:bg-ink/5"}`}>
          <X size={20} />
        </button>
        {children}
      </motion.div>
    </motion.div>
  );
}
