"use client";

import { useEffect, useRef } from "react";
import type { BriefItem } from "@/lib/briefready/types";

interface Props {
  rawText: string;
  items: BriefItem[];
  activeItemId: string | null;
  onSelectItem: (id: string) => void;
}

interface TextSegment {
  text: string;
  item?: BriefItem;
}

function buildSegments(rawText: string, items: BriefItem[]): TextSegment[] {
  const spanned = items
    .filter((i): i is BriefItem & { span: [number, number] } => Array.isArray(i.span))
    .sort((a, b) => a.span[0] - b.span[0]);

  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const item of spanned) {
    const [start, end] = item.span;
    if (start < cursor || start >= rawText.length || end <= start) continue;

    if (start > cursor) {
      segments.push({ text: rawText.slice(cursor, start) });
    }
    segments.push({ text: rawText.slice(start, end), item });
    cursor = end;
  }

  if (cursor < rawText.length) {
    segments.push({ text: rawText.slice(cursor) });
  }

  return segments;
}

export function RedlineSourcePane({ rawText, items, activeItemId, onSelectItem }: Props) {
  const activeRef = useRef<HTMLButtonElement | null>(null);
  const segments = buildSegments(rawText, items);

  useEffect(() => {
    if (activeItemId && activeRef.current) {
      activeRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeItemId]);

  const activeItem = items.find((i) => i.id === activeItemId);

  return (
    <div className="glass-panel rounded-2xl p-5 flex flex-col gap-3.5 h-full">
      <div className="flex items-center justify-between gap-2 border-b border-[rgba(28,55,73,0.1)] pb-3">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#3d5163]">
            Source Exhibit
          </span>
          <h2 className="text-base font-semibold text-[#091520]">Original Client Request</h2>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-medium">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0f9a6e]/12 text-[#0f9a6e] border border-[#0f9a6e]/25">
            Confirmed
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#b7741a]/12 text-[#b7741a] border border-[#b7741a]/25">
            Unclear / Hedged
          </span>
        </div>
      </div>

      <div className="rounded-xl bg-white/80 border border-[rgba(28,55,73,0.12)] p-4 text-[14.5px] leading-7 text-[#091520] whitespace-pre-wrap font-normal min-h-[160px]">
        {segments.map((seg, idx) => {
          if (!seg.item) {
            return <span key={idx}>{seg.text}</span>;
          }
          const isSelected = seg.item.id === activeItemId;
          const isUnclear = seg.item.status === "unclear";
          return (
            <button
              key={seg.item.id + idx}
              ref={isSelected ? activeRef : undefined}
              type="button"
              onClick={() => onSelectItem(seg.item!.id)}
              title={seg.item.riskReason || seg.item.title}
              className={[
                "inline text-left rounded px-1 py-0.5 mx-0.5 transition-all cursor-pointer",
                isUnclear
                  ? "bg-[#b7741a]/15 border-b-2 border-dashed border-[#b7741a] text-[#091520] hover:bg-[#b7741a]/25"
                  : "bg-[#0f9a6e]/14 border-b-2 border-[#0f9a6e] text-[#091520] hover:bg-[#0f9a6e]/24",
                isSelected ? "quote-pulse ring-2 ring-[#4bc7f4] bg-[#7cddff]/30" : "",
              ].join(" ")}
            >
              {seg.text}
            </button>
          );
        })}
      </div>

      {activeItem && (
        <div className="rounded-xl bg-[#eef6fc] border border-[#4bc7f4]/40 px-3.5 py-2.5 text-xs text-[#091520]">
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <span className="font-semibold">{activeItem.title}</span>
            <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 rounded bg-white/80 border border-[rgba(28,55,73,0.12)]">
              {activeItem.status === "missing" ? "To be confirmed" : activeItem.status}
            </span>
          </div>
          <p className="text-[#3d5163]">
            {activeItem.riskReason || activeItem.detail}
          </p>
        </div>
      )}

      <p className="text-[11.5px] text-[#6b7c8c] mt-auto">
        Click any highlighted phrase above—or click a quote badge in the brief—to cross-check provenance.
      </p>
    </div>
  );
}
