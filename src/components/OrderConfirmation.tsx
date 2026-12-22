"use client";
import { motion } from "framer-motion";
import { Check, PackageOpen } from "lucide-react";
import type { Order } from "@/types";
import { formatTime, rupees } from "@/lib/utils";
import { DotTime } from "./DotTime";
import { MealPhoto } from "./MealPhoto";
import { spareText, STATUS } from "./Timing";
import { Button } from "./ui";

export function OrderConfirmation({ order, onFood, onRestart }: { order: Order; onFood: () => void; onRestart: () => void }) {
  const { estimate, settings, meal } = order;
  const gate = estimate.gateArrival;
  return (
    <div className="mx-auto max-w-xl px-4 py-6 md:py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-3xl bg-ink text-white">
        <p className="bg-brand px-5 py-3 text-center text-[13px] font-bold text-night">DEMO ORDER — NO REAL PAYMENT OR SWIGGY ORDER PLACED.</p>
        <div className="dots p-5 sm:p-8">
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.15, damping: 14 }} className="grid size-12 place-items-center rounded-full bg-good text-night"><Check strokeWidth={3} /></motion.span>
          <h1 className="mt-4 text-2xl font-bold">Demo order confirmed</h1>
          <p className="mt-1 text-white/75">{meal.name}{meal.restaurant && ` from ${meal.restaurant}`}, {rupees(order.total)}{order.live && " before fees"}</p>
          <p className="mt-1 font-mono text-sm text-white/75" data-testid="order-id">{order.id}</p>
          <p className="mb-3 mt-7 text-sm text-white/75">Be at {settings.gate} by</p>
          <DotTime minutes={gate} colour="#fff" />
          <dl className="mt-6 divide-y divide-white/10 border-y border-white/10 text-sm">
            <div className="flex justify-between gap-4 py-3"><dt className="text-white/70">Estimated hostel return</dt><dd className="whitespace-nowrap font-mono" data-testid="order-return">{estimate.status === "unknown" ? "Unavailable" : formatTime(estimate.estimatedReturn)}</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-white/70">Last entry at {settings.hostel}</dt><dd className="whitespace-nowrap font-mono">{settings.cutoff === null ? "Not set" : formatTime(settings.cutoff)}</dd></div>
          </dl>
          <p className="mt-3 font-mono text-sm font-medium" style={{ color: STATUS[estimate.status].hex }}>{spareText(estimate)}</p>
          <p className="mt-5 leading-relaxed">{gate === null ? `Keep an eye on the delivery and head to ${settings.gate} when it's close.` : `Head to ${settings.gate} so you're there when your food arrives, then walk straight back.`} Delivery times are estimates.</p>
          <div className="mt-6 grid gap-2.5 sm:grid-cols-2"><Button onClick={onFood}>Back to food</Button><Button tone="dark" onClick={onRestart}>Restart demo</Button></div>
        </div>
      </motion.div>
    </div>
  );
}

export function OrderHistory({ orders, onFood }: { orders: Order[]; onFood: () => void }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-6 md:py-10">
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">My Orders</h1>
      {orders.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-ink/20 px-6 py-14 text-center">
          <PackageOpen className="mx-auto text-soft" strokeWidth={1.4} size={36} />
          <p className="mt-3 font-semibold">No demo orders yet.</p>
          <p className="mb-5 mt-1 text-sm text-soft">Place one and it shows up here until you reset the demo.</p>
          <Button onClick={onFood}>Find dinner</Button>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {orders.map((o) => (
            <li key={o.id} className="flex gap-4 rounded-2xl bg-white p-4 shadow-[0_1px_3px_rgb(0_0_0/0.08)]">
              <MealPhoto meal={o.meal} className="size-20 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1 text-sm">
                <p className="flex justify-between gap-3 text-base font-semibold">{o.meal.name}<span className="font-mono">{rupees(o.total)}</span></p>
                <p className="font-mono text-xs text-soft">{o.id}, demo order{o.live ? " using live Swiggy details" : ""}</p>
                <p className="mt-2">{o.settings.gate} {o.estimate.gateArrival === null ? "time unavailable" : formatTime(o.estimate.gateArrival)}{o.estimate.status !== "unknown" && <><br />Back {formatTime(o.estimate.estimatedReturn)}</>}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
