import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ current, total, onChange }) {
  const pages = [];

  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i);
  } else {
    pages.push(1);
    if (current > 3)        pages.push("...");
    for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) pages.push(i);
    if (current < total - 2) pages.push("...");
    pages.push(total);
  }

  const btn = "w-9 h-9 flex items-center justify-center rounded-lg text-[13px] font-semibold transition-colors";

  return (
    <div className="flex items-center justify-center gap-1">
      <button
        onClick={() => onChange(current - 1)} disabled={current === 1}
        className={`${btn} border border-[#EAECF0] text-[#344054] hover:border-[#08B63E] hover:text-[#08B63E] disabled:opacity-40 disabled:cursor-not-allowed`}
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      {pages.map((p, i) =>
        p === "..." ? (
          <span key={`dot-${i}`} className="w-9 h-9 flex items-center justify-center text-[#667085] text-sm">…</span>
        ) : (
          <button key={p} onClick={() => onChange(p)}
            className={`${btn} ${p === current
              ? "bg-[#08B63E] text-white shadow-[0_2px_8px_rgba(8,182,62,0.30)]"
              : "border border-[#EAECF0] text-[#344054] hover:border-[#08B63E] hover:text-[#08B63E]"
            }`}>
            {p}
          </button>
        )
      )}

      <button
        onClick={() => onChange(current + 1)} disabled={current === total}
        className={`${btn} border border-[#EAECF0] text-[#344054] hover:border-[#08B63E] hover:text-[#08B63E] disabled:opacity-40 disabled:cursor-not-allowed`}
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}