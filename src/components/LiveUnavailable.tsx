import { Code, Play } from "lucide-react";

const CODE_URL = "https://github.com/nachiketa11/Swiggy-returncheck/tree/main/src/lib/server";
const link = "inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition";

/** Shown where live search can't work yet, in place of a button that would only fail. */
export function LiveUnavailable({ videoUrl }: { videoUrl: string | null }) {
  return (
    <section aria-label="Live Swiggy search" data-testid="live-unavailable" className="mt-4">
      <p data-testid="data-source" className="label mb-3 flex items-center gap-2 font-semibold"><span className="size-2 rounded-full border-2 border-mute" />SIMULATED DATA</p>
      <div className="dots rounded-2xl bg-ink p-5 text-white">
        <h2 className="font-semibold">Built to use real Swiggy delivery times</h2>
        <p className="mt-1 text-sm leading-relaxed text-white/75">
          ReturnCheck can find an open restaurant through Swiggy's MCP server and work out your return from Swiggy's own estimate. Swiggy has to approve this web address before sign-in works here, so live search currently runs on our own computer and the menu below uses sample data.
        </p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {videoUrl && <a href={videoUrl} target="_blank" rel="noreferrer" className={`${link} bg-brand text-night hover:bg-[#ff9238]`}><Play size={16} />Watch it live</a>}
          <a href={CODE_URL} target="_blank" rel="noreferrer" className={`${link} border border-white/25 hover:bg-white/10`}><Code size={16} />See the MCP code</a>
        </div>
      </div>
    </section>
  );
}
