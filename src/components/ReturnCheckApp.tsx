"use client";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { ChevronUp } from "lucide-react";
import { useEffect, useReducer, useRef, useState } from "react";
import type { LiveResults, Meal } from "@/types";
import { estimateReturn, findFasterMeals } from "@/lib/calculator";
import { MEALS } from "@/lib/mock-data";
import { initialState, reducer } from "@/lib/store";
import type { Mode } from "@/lib/store";
import { formatTime, istMinutes } from "@/lib/utils";
import { Checkout } from "./Checkout";
import { DemoClock } from "./DemoClock";
import { FasterAlternatives } from "./FasterAlternatives";
import { FoodDiscovery } from "./FoodDiscovery";
import { Header, type NavKey } from "./Header";
import { HostelConfig } from "./HostelConfig";
import { CARD_SIGN_IN, LiveRestaurantCard } from "./LiveRestaurantCard";
import { LiveUnavailable } from "./LiveUnavailable";
import { LiveSearch } from "./LiveSearch";
import { OrderConfirmation, OrderHistory } from "./OrderConfirmation";
import { ReturnCheckPanel } from "./ReturnCheckPanel";
import { STATUS } from "./Timing";
import { Sheet } from "./ui";

const NOTICES: Record<string, string> = {
  connected: "Swiggy connected. Search for something.",
  cancelled: "Swiggy sign-in was cancelled.",
  expired: "That sign-in link expired. Please connect again.",
  "connect-failed": "Swiggy didn't accept the sign-in request. This address may still need Swiggy's approval.",
  "not-configured": "Swiggy sign-in isn't set up on this deployment yet.",
};
const NO_MEALS: Meal[] = [];

const isDesktop = () => window.matchMedia("(min-width: 1024px)").matches;

export function ReturnCheckApp({ liveReady, videoUrl }: { liveReady: boolean; videoUrl: string | null }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [sheet, setSheet] = useState<"panel" | "faster" | null>(null);
  const [configOpen, setConfigOpen] = useState(false);
  const [flash, setFlash] = useState(0);
  const [run, setRun] = useState(0);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const toastId = useRef(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [cardStart, setCardStart] = useState(false);

  const { now, settings, view, orders } = state;
  const live = state.mode === "live";
  const meals = live ? (state.live?.meals ?? NO_MEALS) : MEALS;
  const meal = meals.find((m) => m.id === state.mealId) ?? null;
  const estimate = estimateReturn(now, meal?.etaMinutes ?? null, settings);
  const onTime = estimate.status === "on-time";
  const riskKey = `${meal?.id}:${estimate.status === "unknown" ? "unknown" : estimate.estimatedReturn}:${settings.cutoff}`;
  const status = STATUS[estimate.status];

  const notify = (text: string) => setToast({ id: ++toastId.current, text });
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => { window.scrollTo(0, 0); }, [view, run]); // braces matter: newer Chrome returns a promise here

  // Live mode follows the real clock in India. Demo mode keeps its own.
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => dispatch({ type: "setTime", now: istMinutes() }), 5000);
    return () => clearInterval(t);
  }, [live]);
  // Returning from Swiggy sign-in.
  useEffect(() => {
    const result = new URLSearchParams(window.location.search).get("swiggy");
    if (!result || !liveReady) return;
    window.history.replaceState(null, "", window.location.pathname);
    setNotice(NOTICES[result] ?? null);
    let fromCard = false;
    try {
      fromCard = sessionStorage.getItem(CARD_SIGN_IN) === "1";
      sessionStorage.removeItem(CARD_SIGN_IN);
    } catch { /* storage blocked */ }
    // Signed in from the single-restaurant card: stay on the sample menu and fill the card in.
    if (fromCard) setCardStart(result === "connected");
    else dispatch({ type: "mode", mode: "live", now: istMinutes() });
  }, [liveReady]);

  function setMode(mode: Mode) {
    setSheet(null);
    setNotice(null);
    dispatch({ type: "mode", mode, now: mode === "live" ? istMinutes() : initialState.now });
  }
  function showResults(results: LiveResults) {
    setNotice(null);
    const first = results.meals.find((m) => !m.unavailable && m.etaMinutes !== null) ?? results.meals.find((m) => !m.unavailable);
    dispatch({ type: "liveResults", results, mealId: first?.id ?? null });
  }

  function choose(next: Meal, switched = false) {
    const e = estimateReturn(now, next.etaMinutes, settings);
    dispatch({ type: "select", mealId: next.id, onTime: e.status === "on-time" });
    notify(`${switched ? "Switched to" : "Selected"} ${next.name}`);
    setSheet(view === "food" && !isDesktop() ? "panel" : null);
  }
  function checkout() {
    setSheet(null);
    dispatch({ type: "checkout", onTime });
  }
  function navigate(key: NavKey) {
    setSheet(null);
    if (key !== "returncheck") return dispatch({ type: "view", view: key });
    dispatch({ type: "view", view: "food" });
    if (isDesktop()) { window.scrollTo({ top: 0, behavior: "smooth" }); setFlash((n) => n + 1); } else if (meal) setSheet("panel");
  }
  function reset() {
    dispatch({ type: "reset" });
    setSheet(null);
    setConfigOpen(false);
    setRun((n) => n + 1);
    notify("Demo reset to 08:15 PM");
  }
  function editHostel() {
    dispatch({ type: "view", view: "food" });
    setConfigOpen(true);
    setTimeout(() => document.getElementById("hostel")?.scrollIntoView({ behavior: "smooth" }), 80);
  }

  const panel = !meal ? (
    <section aria-label="ReturnCheck" className="dots p-6 text-white">
      <h2 className="text-xl font-bold">Search to check a live meal</h2>
      <p className="mt-2 text-sm text-white/75">Pick a result and its return time appears here, using Swiggy's delivery estimate.</p>
    </section>
  ) : <ReturnCheckPanel meal={meal} now={now} settings={settings} estimate={estimate} onFaster={() => setSheet("faster")} onCheckout={checkout} />;

  return (
    <MotionConfig reducedMotion="user">
      <DemoClock now={now} live={live} onAdvance={(minutes) => dispatch({ type: "advance", minutes })} onSet={(t) => dispatch({ type: "setTime", now: t })} onReset={reset} />
      <Header active={sheet === "panel" ? "returncheck" : view === "orders" ? "orders" : "food"} orderCount={orders.length} settings={settings} onNavigate={navigate} onEdit={editHostel} />

      <main key={`${view}-${run}`}>
        {view === "food" && (
          <>
            <HostelConfig settings={settings} open={configOpen} onToggle={() => setConfigOpen(!configOpen)} onChange={(patch) => dispatch({ type: "settings", patch })} />
            <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 pb-32 pt-6 lg:grid-cols-[1fr_23rem] lg:pb-16">
              <FoodDiscovery key={state.mode} meals={meals} now={now} settings={settings} selectedId={meal?.id ?? null} onSelect={choose} live={live}
                modeBar={!liveReady ? <LiveUnavailable videoUrl={videoUrl} /> : <><LiveSearch mode={state.mode} gate={settings.gate} results={state.live} notice={notice} onMode={setMode} onResults={showResults} onClear={() => dispatch({ type: "clearLive" })} onDisconnected={() => { setMode("live"); notify("Swiggy disconnected"); }} />
                  {!live && <LiveRestaurantCard settings={settings} autoStart={cardStart} notice={notice} onMore={() => { setCardStart(false); setMode("live"); }} />}</>} />
              <motion.aside key={flash} initial={flash ? { scale: 1.03 } : false} animate={{ scale: 1 }} className="sticky top-16 hidden max-h-[calc(100vh-5rem)] overflow-y-auto rounded-3xl bg-ink shadow-xl [scrollbar-width:none] lg:block">{panel}</motion.aside>
            </div>
            {meal && <button type="button" onClick={() => setSheet("panel")} className="fixed inset-x-3 bottom-3 z-20 flex min-h-16 items-center justify-between gap-3 rounded-2xl bg-ink px-4 text-left text-white shadow-2xl lg:hidden">
              <span className="min-w-0"><span className="block truncate font-semibold">{meal.name}</span><span className="label font-semibold" style={{ color: status.hex }}>{status.label}</span></span>
              <span className="flex items-center gap-2 font-mono text-sm font-medium" style={{ color: status.hex }}>{estimate.status === "unknown" ? "No estimate" : `Back ${formatTime(estimate.estimatedReturn)}`}<ChevronUp size={18} className="text-white" /></span>
            </button>}
          </>
        )}
        {view === "checkout" && meal && (
          <Checkout live={live} meal={meal} now={now} settings={settings} estimate={estimate} wasOnTime={state.wasOnTime} accepted={state.accepted === riskKey}
            onAccept={() => dispatch({ type: "accept", key: riskKey })} onFaster={() => setSheet("faster")} onBack={() => dispatch({ type: "view", view: "food" })}
            onOrdered={(order) => { setSheet(null); dispatch({ type: "ordered", order }); }} />
        )}
        {view === "confirmed" && orders[0] && <OrderConfirmation order={orders[0]} onFood={() => dispatch({ type: "view", view: "food" })} onRestart={reset} />}
        {view === "orders" && <OrderHistory orders={orders} onFood={() => dispatch({ type: "view", view: "food" })} />}
      </main>

      <AnimatePresence>
        {sheet === "panel" && meal && <Sheet key="panel" dark title="ReturnCheck timing" onClose={() => setSheet(null)}>{panel}</Sheet>}
        {sheet === "faster" && meal && <FasterAlternatives key="faster" selected={meal} estimate={estimate} options={findFasterMeals(meal, meals, now, settings).slice(0, 5)} now={now} settings={settings} onPick={(m) => choose(m, true)} onClose={() => setSheet(null)} />}
      </AnimatePresence>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-36 z-[60] flex justify-center lg:bottom-16 px-4">
        <AnimatePresence>
          {toast && <motion.p key={toast.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute rounded-full border border-white/15 bg-night px-4 py-2.5 text-sm font-medium text-white shadow-lg">{toast.text}</motion.p>}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
