"use client";

import { ArrowRight, Info, Sparkles, X } from "lucide-react";
import type { VisualItem, VisualSpec } from "@/lib/schemas/course";

interface VisualStageProps {
  visual: VisualSpec;
  selectedIndex: number | null;
  onSelectNode: (index: number | null) => void;
}

function InspectorPopover({
  item,
  onClose,
}: {
  item: VisualItem;
  onClose: () => void;
}) {
  return (
    <div className="mt-5 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--bg-surface)] p-4 shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent-primary)]">
          <Info className="h-3.5 w-3.5" />
          <span>Interactive Mode • {item.label}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close inspector"
          className="rounded-md p-0.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <p className="indic-text mt-2 text-sm text-[var(--text-primary)]">{item.detail}</p>
    </div>
  );
}

export function VisualStage({ visual, selectedIndex, onSelectNode }: VisualStageProps) {
  const items = visual.items;
  const activeItem =
    selectedIndex !== null && items[selectedIndex] ? items[selectedIndex] : null;

  const nodeButtonClass = (idx: number) => {
    const active = selectedIndex === idx;
    return `group relative rounded-xl border p-4 text-left transition-all ${
      active
        ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/70 shadow-sm ring-2 ring-[var(--accent-primary)]/20"
        : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]/60 hover:bg-[var(--accent-soft)]/25"
    }`;
  };

  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
            <Sparkles className="h-3 w-3 text-[var(--accent-primary)]" />
            Interactive Canvas • Click any block to inspect
          </span>
          <span className="rounded-full border border-[var(--border-hairline)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
            {visual.template.replace(/_/g, " ")}
          </span>
        </div>

        <h2 className="indic-text mt-4 font-serif text-xl font-medium text-[var(--text-primary)] md:text-2xl">
          {visual.title}
        </h2>

        {/* Template 1: Flow Steps */}
        {visual.template === "flow_steps" && (
          <div className="mt-6 flex flex-wrap items-stretch justify-center gap-3">
            {items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectNode(selectedIndex === idx ? null : idx)}
                  className={`${nodeButtonClass(idx)} min-w-[165px] max-w-[220px]`}
                >
                  <div className="font-mono text-[11px] text-[var(--accent-primary)]">
                    {item.step_or_date || `Step ${idx + 1}`}
                  </div>
                  <div className="indic-text mt-1 text-sm font-semibold text-[var(--text-primary)]">
                    {item.label}
                  </div>
                  {item.sublabel && (
                    <div className="indic-text mt-1 text-xs text-[var(--text-secondary)]">
                      {item.sublabel}
                    </div>
                  )}
                </button>
                {idx < items.length - 1 && (
                  <ArrowRight className="hidden h-4 w-4 shrink-0 text-[var(--accent-primary)] sm:block" />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Template 2: Timeline */}
        {visual.template === "timeline" && (
          <div className="relative mt-6 space-y-3 pl-6">
            <div
              aria-hidden="true"
              className="absolute bottom-3 left-2 top-3 w-0.5 bg-[var(--accent-primary)]/30"
            />
            {items.map((item, idx) => (
              <div key={idx} className="relative">
                <span
                  className={`absolute -left-[22px] top-4 h-3 w-3 rounded-full border-2 ${
                    selectedIndex === idx
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]"
                      : "border-[var(--accent-primary)] bg-[var(--bg-surface)]"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => onSelectNode(selectedIndex === idx ? null : idx)}
                  className={`${nodeButtonClass(idx)} w-full`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="indic-text text-sm font-semibold text-[var(--text-primary)]">
                      {item.label}
                    </span>
                    <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--accent-primary)]">
                      {item.step_or_date}
                    </span>
                  </div>
                  {item.sublabel && (
                    <p className="indic-text mt-1 text-xs text-[var(--text-secondary)]">
                      {item.sublabel}
                    </p>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Template 3: Hierarchy Tree */}
        {visual.template === "hierarchy_tree" && (
          <div className="mt-6 flex flex-col items-center">
            <button
              type="button"
              onClick={() => onSelectNode(selectedIndex === 0 ? null : 0)}
              className={`${nodeButtonClass(0)} w-full max-w-md text-center`}
            >
              <div className="font-mono text-[11px] text-[var(--accent-primary)]">
                {items[0]?.step_or_date || "Core"}
              </div>
              <div className="indic-text mt-1 text-base font-semibold text-[var(--text-primary)]">
                {items[0]?.label}
              </div>
              {items[0]?.sublabel && (
                <div className="indic-text mt-1 text-xs text-[var(--text-secondary)]">
                  {items[0].sublabel}
                </div>
              )}
            </button>

            <div className="h-5 w-0.5 bg-[var(--border-strong)]" />
            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {items.slice(1).map((item, offset) => {
                const idx = offset + 1;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onSelectNode(selectedIndex === idx ? null : idx)}
                    className={nodeButtonClass(idx)}
                  >
                    <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                      {item.step_or_date}
                    </div>
                    <div className="indic-text mt-1 text-sm font-semibold text-[var(--text-primary)]">
                      {item.label}
                    </div>
                    {item.sublabel && (
                      <div className="indic-text mt-1 text-xs text-[var(--text-secondary)]">
                        {item.sublabel}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Template 4: Comparison Cards */}
        {visual.template === "comparison_cards" && (
          <div className="mt-6 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <div className="grid grid-cols-[1.1fr_1fr_1fr] border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)]">
              <span>Aspect</span>
              <span className="indic-text text-[var(--accent-primary)]">
                {visual.left_title || "Option A"}
              </span>
              <span className="indic-text text-[var(--accent-amber)]">
                {visual.right_title || "Option B"}
              </span>
            </div>
            <div className="divide-y divide-[var(--border-hairline)]">
              {items.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectNode(selectedIndex === idx ? null : idx)}
                  className={`grid w-full grid-cols-[1.1fr_1fr_1fr] gap-3 px-4 py-3 text-left text-xs transition-colors ${
                    selectedIndex === idx
                      ? "bg-[var(--accent-soft)]/70"
                      : "hover:bg-[var(--bg-canvas)]"
                  }`}
                >
                  <span className="indic-text font-semibold text-[var(--text-primary)]">
                    {item.label}
                  </span>
                  <span className="indic-text text-[var(--text-secondary)]">
                    {item.comparison_left || item.sublabel}
                  </span>
                  <span className="indic-text text-[var(--text-secondary)]">
                    {item.comparison_right || item.step_or_date}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Template 5: Annotated Scene Card */}
        {visual.template === "annotated_scene_card" && (
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {items.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectNode(selectedIndex === idx ? null : idx)}
                className={nodeButtonClass(idx)}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--accent-primary)]">
                    {item.step_or_date || `0${idx + 1}`}
                  </span>
                </div>
                <div className="indic-text mt-2 text-sm font-semibold text-[var(--text-primary)]">
                  {item.label}
                </div>
                {item.sublabel && (
                  <div className="indic-text mt-1 text-xs text-[var(--text-secondary)]">
                    {item.sublabel}
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {activeItem && (
        <InspectorPopover item={activeItem} onClose={() => onSelectNode(null)} />
      )}
    </div>
  );
}
