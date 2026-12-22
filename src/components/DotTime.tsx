import { clockParts } from "@/lib/utils";

/** 5x7 dot-matrix glyphs, one 5-bit number per row. */
const GLYPHS: Record<string, number[]> = {
  "0": [14, 17, 17, 17, 17, 17, 14], "1": [4, 12, 4, 4, 4, 4, 14], "2": [14, 17, 1, 2, 4, 8, 31],
  "3": [14, 17, 1, 6, 1, 17, 14], "4": [2, 6, 10, 18, 31, 2, 2], "5": [31, 16, 30, 1, 1, 17, 14],
  "6": [14, 16, 16, 30, 17, 17, 14], "7": [31, 1, 2, 4, 4, 8, 8], "8": [14, 17, 17, 14, 17, 17, 14],
  "9": [14, 17, 17, 15, 1, 1, 14], "-": [0, 0, 0, 14, 0, 0, 0],
};
const COLON = [0, 0, 1, 0, 1, 0, 0];

/** Flip-dot clock: every dot is always present and only its state changes, so times morph. */
export function DotTime({ minutes, colour }: { minutes: number | null; colour: string }) {
  const time = minutes === null ? null : clockParts(minutes);
  const chars = (time?.digits ?? "--:--").split("");
  const dots: { x: number; y: number; on: boolean }[] = [];
  let left = 0;
  for (const char of chars) {
    const width = char === ":" ? 1 : 5;
    const rows = char === ":" ? COLON : GLYPHS[char];
    for (let y = 0; y < 7; y++)
      for (let x = 0; x < width; x++) dots.push({ x: left + x, y, on: ((rows[y] >> (width - 1 - x)) & 1) === 1 });
    left += width + 1;
  }
  return (
    <div className="flex items-end gap-3" role="img" aria-label={time ? `${time.digits} ${time.period}` : "Time unavailable"}>
      <svg viewBox={`0 0 ${left - 1} 7`} className="w-full max-w-72" aria-hidden>
        {dots.map((d, i) => (
          <circle key={i} className="dot" cx={d.x + 0.5} cy={d.y + 0.5} r={0.39} fill={d.on ? colour : "#fff"} opacity={d.on ? 1 : 0.07} style={{ transitionDelay: `${d.x * 9}ms` }} />
        ))}
      </svg>
      {time && <span className="font-mono text-lg font-medium leading-none" style={{ color: colour }}>{time.period}</span>}
    </div>
  );
}
