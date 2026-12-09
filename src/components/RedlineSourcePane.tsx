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
    <div className="workbench-surface rounded-xl flex flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[rgba(28,55,73,0.11)] bg-white/50">
        <h2 className="text-sm font-semibold text-[#091520]">Original Client Request</h2>
        <div className="flex items-center gap-3 text-[11.5px] font-medium text-[#3d5163]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#0f9a6e]" aria-hidden="true" />
            Confirmed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#b7741a]" aria-hidden="true" />
            Unclear
          </span>
        </div>
      </div>

      <div className="p-4 text-[14.5px] leading-7 text-[#091520] whitespace-pre-wrap min-h-[150px] bg-white/55">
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
                "inline text-left rounded-sm px-0.5 py-0.5 btn-ease cursor-pointer",
                isUnclear
                  ? "bg-[#b7741a]/14 border-b-2 border-dashed border-[#b7741a] text-[#091520] hover:bg-[#b7741a]/24"
                  : "bg-[#0f9a6e]/12 border-b-2 border-[#0f9a6e] text-[#091520] hover:bg-[#0f9a6e]/22",
                isSelected ? "quote-pulse ring-2 ring-[#4bc7f4] bg-[#7cddff]/30" : "",
              ].join(" ")}
            >
              {seg.text}
            </button>
          );
        })}
      </div>

      {activeItem && (
        <div
          aria-live="polite"
          className="px-4 py-2.5 border-t border-[rgba(28,55,73,0.11)] bg-[#eef6fc]/90 text-xs text-[#091520]"
        >
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <span className="font-semibold">{activeItem.title}</span>
            <span className="font-mono text-[10.5px] uppercase text-[#3d5163]">
              {activeItem.status === "missing" ? "To be confirmed" : activeItem.status}
            </span>
          </div>
          <p className="text-[#3d5163]">{activeItem.riskReason || activeItem.detail}</p>
        </div>
      )}

      <div className="px-4 py-2 border-t border-[rgba(28,55,73,0.08)] bg-white/40 text-[11.5px] text-[#5a6b7a]">
        Select any highlighted phrase or brief quote to inspect source provenance.
      </div>
    </div>
  );
}
