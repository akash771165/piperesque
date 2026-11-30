"use client";

import { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import type { FAQItem } from "@/lib/seo/schema";

export interface FAQAccordionProps {
  items: FAQItem[];
  defaultOpenIndex?: number | null;
  allowMultiple?: boolean;
  showControls?: boolean;
}

export default function FAQAccordion({
  items,
  defaultOpenIndex = 0,
  allowMultiple = true,
  showControls,
}: FAQAccordionProps) {
  const baseId = useId();
  const prefersReducedMotion = useReducedMotion();

  const [openIndices, setOpenIndices] = useState<number[]>(() => {
    if (
      defaultOpenIndex !== null &&
      defaultOpenIndex >= 0 &&
      defaultOpenIndex < items.length
    ) {
      return [defaultOpenIndex];
    }
    return [];
  });

  if (items.length === 0) {
    return null;
  }

  const allOpen = openIndices.length === items.length;
  const shouldShowControls = showControls ?? (allowMultiple && items.length >= 3);

  function toggleItem(index: number) {
    setOpenIndices((prev) => {
      const isOpen = prev.includes(index);
      if (isOpen) {
        return prev.filter((item) => item !== index);
      }
      return allowMultiple ? [...prev, index] : [index];
    });
  }

  function handleToggleAll() {
    if (allOpen) {
      setOpenIndices([]);
    } else {
      setOpenIndices(items.map((_, idx) => idx));
    }
  }

  return (
    <div>
      {shouldShowControls && (
        <div className="mb-4 flex items-center justify-between gap-4 text-sm text-slate-500">
          <p className="tabular-nums">
            {items.length} questions · {openIndices.length} open
          </p>
          <button
            type="button"
            onClick={handleToggleAll}
            className="whitespace-nowrap shrink-0 rounded-md px-2.5 py-1.5 text-sm font-semibold text-blue-700 transition-colors duration-150 hover:bg-blue-50 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            {allOpen ? "Collapse all" : "Expand all"}
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white divide-y divide-slate-200">
        {items.map((faq, index) => {
          const isOpen = openIndices.includes(index);
          const buttonId = `${baseId}-faq-btn-${index}`;
          const panelId = `${baseId}-faq-panel-${index}`;
          const indexLabel = String(index + 1).padStart(2, "0");

          return (
            <div key={faq.question}>
              <h3 className="m-0">
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(index)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors duration-150 hover:bg-slate-50/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 sm:px-6"
                >
                  <span className="flex items-baseline gap-3.5 pr-2">
                    <span
                      aria-hidden="true"
                      className="font-mono text-xs font-medium tabular-nums text-slate-400 select-none"
                    >
                      {indexLabel}
                    </span>
                    <span className="text-base font-semibold leading-snug text-slate-950 sm:text-lg">
                      {faq.question}
                    </span>
                  </span>

                  <ChevronDown
                    size={20}
                    aria-hidden="true"
                    className={`shrink-0 text-slate-500 transition-transform duration-200 ease-out ${
                      isOpen ? "rotate-180 text-blue-700" : ""
                    }`}
                  />
                </button>
              </h3>

              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                hidden={!isOpen}
              >
                <motion.div
                  key={isOpen ? "open" : "closed"}
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: -4 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.18,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="px-5 pb-6 pt-0 sm:px-6 sm:pl-[3.25rem]"
                >
                  <p className="max-w-3xl text-[15px] leading-7 text-slate-600 sm:text-base">
                    {faq.answer}
                  </p>
                </motion.div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
