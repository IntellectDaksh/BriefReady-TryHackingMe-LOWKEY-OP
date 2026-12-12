"use client";

import { useEffect, useRef, useState } from "react";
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
  const [filter, setFilter] = useState<"all" | "confirmed" | "unclear">("all");
  const [hoveredItem, setHoveredItem] = useState<BriefItem | null>(null);
  const filteredItems =
    filter === "all" ? items : items.filter((i) => i.status === filter);
  const segments = buildSegments(rawText, filteredItems);

  useEffect(() => {
    if (activeItemId && activeRef.current) {
      activeRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeItemId]);

  const activeItem = items.find((i) => i.id === activeItemId);

  return (
    <div className="workbench-surface rounded-xl flex flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[rgba(28,55,73,0.11)] bg-white/50">
        <h2 className="text-sm font-semibold text-[#091520]">Original Client Request</h2>
        <div className="flex items-center gap-1.5 text-[11px] font-medium">
          {(
            [
              { key: "all", label: "All" },
              { key: "confirmed", label: "Confirmed", dot: "bg-[#0f9a6e]" },
              { key: "unclear", label: "Unclear", dot: "bg-[#b7741a]" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border btn-ease cursor-pointer ${
                filter === tab.key
                  ? "bg-[#091520] text-white border-[#091520]"
                  : "bg-white/70 text-[#3d5163] border-[rgba(28,55,73,0.14)] hover:bg-[#eef6fc]"
              }`}
            >
              {"dot" in tab && <span className={`w-1.5 h-1.5 rounded-full ${tab.dot}`} aria-hidden="true" />}
              {tab.label}
            </button>
          ))}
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
              onMouseEnter={() => setHoveredItem(seg.item!)}
              onMouseLeave={() => setHoveredItem((prev) => (prev?.id === seg.item!.id ? null : prev))}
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

      {(activeItem || hoveredItem) && (
        <div
          aria-live="polite"
          className="px-4 py-2.5 border-t border-[rgba(28,55,73,0.11)] bg-[#eef6fc]/90 text-xs text-[#091520] space-y-1"
        >
          {(() => {
            const shown = hoveredItem ?? activeItem!;
            return (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{shown.title}</span>
                  <span className="font-mono text-[10.5px] uppercase text-[#3d5163]">
                    {shown.status === "missing" ? "Missing" : shown.status}
                  </span>
                </div>
                <p className="text-[#3d5163]">{shown.riskReason || shown.detail}</p>
                {shown.needToKnow && (
                  <p className="text-[11px] font-medium text-[#9a5b0c]">
                    Need to know: {shown.needToKnow}
                  </p>
                )}
              </>
            );
          })()}
        </div>
      )}

      <div className="px-4 py-2 border-t border-[rgba(28,55,73,0.08)] bg-white/40 text-[11.5px] text-[#5a6b7a]">
        Select any highlighted phrase or brief quote to inspect source provenance.
      </div>
    </div>
  );
}
