"use client";
import { LoaderCircle, Radio, RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { HostelSettings, LiveFailure, LiveResults, LiveSearchResponse } from "@/types";
import { estimateReturn } from "@/lib/calculator";
import { formatTime, istClock, istMinutes } from "@/lib/utils";
import { spareText, STATUS } from "./Timing";
import { Button } from "./ui";

const LABEL = { live: "LIVE SWIGGY DATA", staging: "SWIGGY STAGING DATA", test: "TEST SERVER DATA" };
export const CARD_SIGN_IN = "rc-card-sign-in";

/**
 * One real restaurant beside the sample menu. It keeps its own real clock and never
 * feeds the sample menu, the demo clock or checkout.
 */
export function LiveRestaurantCard({ settings, autoStart, notice, onMore }: { settings: HostelSettings; autoStart: boolean; notice: string | null; onMore: () => void }) {
  const { gate } = settings;
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<LiveResults | null>(null);
  const [failure, setFailure] = useState<LiveFailure | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const request = useRef(0);

  async function load() {
    const id = ++request.current;
    setBusy(true);
    setFailure(null);
    setResult(null);
    let data: LiveSearchResponse;
    try {
      const response = await fetch("/api/swiggy/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: "biryani", gate }) });
      data = (await response.json()) as LiveSearchResponse;
    } catch {
      data = { ok: false, code: "UPSTREAM", message: "Couldn't reach the server. Check your connection and try again." };
    }
    if (id !== request.current) return; // the gate changed while waiting
    setBusy(false);
    setNow(istMinutes());
    if (data.ok) setResult(data);
    else setFailure(data);
  }
  useEffect(() => {
    request.current++;
    setBusy(false);
    setResult(null);
    setFailure(null);
  }, [gate]);
  useEffect(() => { if (autoStart) load(); }, [autoStart]);
  useEffect(() => {
    if (!result) return;
    const t = setInterval(() => setNow(istMinutes()), 5000);
    return () => clearInterval(t);
  }, [result]);

  function connect() {
    try { sessionStorage.setItem(CARD_SIGN_IN, "1"); } catch { /* returns to live mode instead */ }
    window.location.assign("/api/swiggy/connect");
  }

  const place = result?.topRestaurant ?? null;
  const estimate = place && now !== null ? estimateReturn(now, place.etaMinutes, settings) : null;
  const status = estimate && STATUS[estimate.status];
  return (
    <section aria-label="Live restaurant" data-testid="live-card" className="dots mt-4 rounded-2xl bg-ink p-5 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">One real restaurant, right now</h2>
        {result && <span className={`label flex items-center gap-1.5 font-semibold ${result.source === "live" ? "text-[#1fc07e]" : "text-[#ff7448]"}`}><Radio size={14} />{LABEL[result.source]}</span>}
      </div>

      {!result && (
        <>
          <p role={failure ? "alert" : undefined} className="mt-1 text-sm text-white/75">
            {failure ? failure.message : notice ?? `Ask Swiggy for an open restaurant delivering to ${gate}, and see when you'd be back.`}
            {failure?.code === "NEEDS_AUTH" && (failure.canConnect ? " It happens on Swiggy's own page." : " Sign-in isn't set up on this deployment yet.")}
          </p>
          <div className="mt-4">
            {failure?.code === "NEEDS_AUTH"
              ? failure.canConnect && <Button onClick={connect}>Connect Swiggy</Button>
              : <Button onClick={load} disabled={busy}>{busy ? <><LoaderCircle size={17} className="animate-spin" />Asking Swiggy</> : failure ? "Try again" : "Check a real restaurant"}</Button>}
          </div>
        </>
      )}

      {result && !place && <p className="mt-2 text-sm text-white/75">Swiggy returned no open restaurant with a delivery estimate for {result.gate}, so there's no return time to show.</p>}

      {result && place && estimate && status && now !== null && (
        <>
          <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <div className="min-w-0">
              <p data-testid="live-name" className="text-2xl font-bold leading-tight">{place.name}</p>
              <p className="mt-1 text-sm text-white/75">{[place.cuisine, place.rating !== null && `rated ${place.rating.toFixed(1)}`, place.distanceKm !== null && `${place.distanceKm.toFixed(1)} km away`].filter(Boolean).join(", ")}</p>
              <p className="mt-2 text-sm">Swiggy's delivery estimate to {result.gate}: <strong className="whitespace-nowrap font-mono" data-testid="live-eta">{place.etaMinutes} min</strong></p>
            </div>
            {estimate.status !== "unknown" ? (
              <div className="sm:text-right">
                <p className="text-sm text-white/75">Back at {settings.hostel}</p>
                <p data-testid="live-return" className="whitespace-nowrap font-mono text-3xl font-semibold" style={{ color: status.hex }}>{formatTime(estimate.estimatedReturn)}</p>
                <p className="font-mono text-[13px]" style={{ color: status.hex }}>{spareText(estimate)}</p>
              </div>
            ) : <p className="text-sm text-white/75">Return time unavailable. Fill in your walk, buffer and last entry.</p>}
          </div>
          {estimate.status !== "unknown" && (
            <p className="mt-4 border-t border-white/15 pt-3 font-mono text-[13px] leading-relaxed text-white/80">
              {formatTime(now)} now + {place.etaMinutes} delivery + {settings.pickupWalkMinutes} pickup and walk + {settings.bufferMinutes} buffer = {formatTime(estimate.estimatedReturn)}
            </p>
          )}
        </>
      )}

      {result && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-white/75">
          <p className="flex items-center gap-2 py-2 text-base font-medium text-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="https://mcp.swiggy.com/builders/_next/static/media/swiggy-square.7cc98075.jpg" alt="" width={32} height={32} className="rounded-[6.4px]" onError={(e) => { e.currentTarget.style.display = "none"; }} />
            Powered by Swiggy
          </p>
          <span>Fetched <span className="whitespace-nowrap font-mono text-[13px]">{istClock(result.fetchedAt)}</span></span>
          <span className="flex gap-4">
            <button type="button" onClick={load} className="flex min-h-11 items-center gap-1.5 font-semibold text-white hover:underline"><RefreshCw size={14} />Refresh</button>
            <button type="button" onClick={onMore} className="min-h-11 font-semibold text-white hover:underline">More live results</button>
          </span>
        </div>
      )}
    </section>
  );
}
