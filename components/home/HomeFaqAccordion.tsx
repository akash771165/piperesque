"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export interface HomeFaqItem {
  question: string;
  answer: string;
}

export default function HomeFaqAccordion({ items }: { items: readonly HomeFaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question} className="px-5 py-1 sm:px-6">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 py-4 text-left text-base font-bold text-slate-900 transition-colors hover:text-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
            >
              <span>{item.question}</span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-150 ${
                  isOpen ? "rotate-180 text-orange-600" : ""
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="pb-5 pr-8 text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
