"use client";
import { LoaderCircle, LogOut, Radio, Search, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import type { LiveFailure, LiveResults, LiveSearchResponse } from "@/types";
import type { Mode } from "@/lib/store";
import { istClock } from "@/lib/utils";
import { Button } from "./ui";

const SOURCE = { live: "LIVE SWIGGY DATA", staging: "SWIGGY STAGING DATA", test: "TEST SERVER DATA" };
const QUICK = ["Biryani", "Rice bowl", "Meals", "Rolls"];

interface Props {
  mode: Mode; gate: string; results: LiveResults | null; notice: string | null;
  onMode: (m: Mode) => void; onResults: (r: LiveResults) => void; onDisconnected: () => void; onClear: () => void;
}

/** Mode switch, live search and connection status. Live and sample meals never appear together. */
export function LiveSearch({ mode, gate, results, notice, onMode, onResults, onDisconnected, onClear }: Props) {
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<LiveFailure | null>(null);
  const live = mode === "live";
  useEffect(() => setFailure(null), [gate, mode]);

  async function search(text: string) {
    const term = text.trim();
    if (busy || term.length < 2) return;
    setQuery(term);
    setBusy(true);
    setFailure(null);
    onClear(); // never leave an earlier search on screen under a new one
    try {
      const response = await fetch("/api/swiggy/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: term, gate }) });
      const data = (await response.json()) as LiveSearchResponse;
      if (data.ok) onResults(data);
      else setFailure(data);
    } catch {
      setFailure({ ok: false, code: "UPSTREAM", message: "Couldn't reach the server. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
  }
  async function disconnect() {
    await fetch("/api/swiggy/disconnect", { method: "POST" }).catch(() => {});
    onDisconnected();
  }

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div role="group" aria-label="Data source" className="flex rounded-xl border border-line bg-white p-1">
          {(["demo", "live"] as const).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => mode !== m && onMode(m)}
              className={`min-h-10 rounded-lg px-4 text-sm font-semibold transition ${mode === m ? "bg-ink text-white" : "text-soft hover:text-ink"}`}>
              {m === "demo" ? "Demo" : "Live Swiggy"}
            </button>
          ))}
        </div>
        <p data-testid="data-source" className="label flex items-center gap-2 font-semibold">
          {!live && <><span className="size-2 rounded-full border-2 border-mute" />SIMULATED DATA</>}
          {live && !results && <><span className="size-2 rounded-full bg-mute" />NO LIVE DATA YET</>}
          {live && results && <><Radio size={14} className="text-good-ink" /><span className={results.source === "live" ? "text-good-ink" : "text-warn-ink"}>{SOURCE[results.source]}</span></>}
        </p>
      </div>

      {live && (
        <>
          <form className="mt-3 flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); search(query); }}>
            <span className="relative flex-1">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-soft" />
              <input type="search" aria-label="Search live Swiggy food" placeholder="Biryani, rolls, a restaurant" value={query} maxLength={60} onChange={(e) => setQuery(e.target.value)}
                className="h-12 w-full rounded-xl border border-line bg-white pl-11 pr-4 text-base placeholder:text-soft" />
            </span>
            <Button type="submit" disabled={busy || query.trim().length < 2}>{busy ? <><LoaderCircle size={17} className="animate-spin" />Asking Swiggy</> : "Find live food"}</Button>
          </form>

          {!results && !failure && !busy && (
            <div className="mt-3 rounded-2xl border border-dashed border-ink/20 px-5 py-7">
              <p className="font-semibold">Search Swiggy for delivery to {gate}.</p>
              <p className="mt-1 text-sm text-soft">Return times use Swiggy's own delivery estimate and the real time in India.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {QUICK.map((q) => <button key={q} type="button" onClick={() => search(q)} className="min-h-10 rounded-full border border-line bg-white px-4 text-sm font-medium hover:border-ink/50">{q}</button>)}
              </div>
              {notice && <p role="status" className="mt-4 text-sm font-medium text-warn-ink">{notice}</p>}
            </div>
          )}

          {failure && (
            <div role="alert" data-testid="live-error" className="mt-3 rounded-2xl border border-warn/40 bg-[#fff6f2] p-5">
              <p className="flex items-start gap-2 font-semibold"><TriangleAlert size={18} className="mt-0.5 shrink-0 text-warn-ink" />{failure.message}</p>
              <p className="mt-1 text-sm text-soft">
                {failure.code === "NEEDS_AUTH" ? (failure.canConnect ? "You sign in on Swiggy's own page. ReturnCheck never sees your phone number or OTP." : "Swiggy sign-in isn't set up on this deployment yet.")
                  : failure.retryAfter ? `Try again in about ${failure.retryAfter} seconds.` : "No live results are shown. The demo still works."}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {failure.code === "NEEDS_AUTH" && failure.canConnect && <Button onClick={() => window.location.assign("/api/swiggy/connect")}>Connect Swiggy</Button>}
                {["UPSTREAM", "TOOL_FAILED", "RATE_LIMITED"].includes(failure.code) && <Button onClick={() => search(query)}>Try again</Button>}
                <Button tone="light" onClick={() => onMode("demo")}>Use demo data</Button>
              </div>
            </div>
          )}

          {results && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-soft">
              <p>
                {results.meals.length === 0 ? <>Swiggy returned nothing for "{results.query}" at {results.gate}.</> : <>"{results.query}" to {results.gate}, {results.access === "guest" ? "guest search" : "signed in"}.</>}{" "}
                Fetched <span className="whitespace-nowrap font-mono text-[13px] text-ink" data-testid="fetched-at">{istClock(results.fetchedAt)}</span>
              </p>
              {results.access === "signed-in" && <button type="button" onClick={disconnect} className="flex min-h-10 items-center gap-1.5 font-medium text-ink hover:underline"><LogOut size={14} />Disconnect</button>}
              <PoweredBySwiggy />
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** Attribution required by Swiggy's brand guidelines wherever its data is shown. */
function PoweredBySwiggy() {
  return (
    <p className="flex items-center gap-2 p-2 text-base font-medium text-ink">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="https://mcp.swiggy.com/builders/_next/static/media/swiggy-square.7cc98075.jpg" alt="" width={32} height={32} className="rounded-[6.4px]" onError={(e) => { e.currentTarget.style.display = "none"; }} />
      Powered by Swiggy
    </p>
  );
}
