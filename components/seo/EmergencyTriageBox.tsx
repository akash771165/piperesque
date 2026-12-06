import { AlertTriangle, Phone, ShieldCheck } from "lucide-react";

export interface EmergencyTriageBoxProps {
  areaLabel?: string;
  stepOneTitle?: string;
  stepOneDetail?: string;
  stepTwoDetail?: string;
  ctaLabel?: string;
  phoneEvent?: string;
}

/**
 * Above-the-fold 2-step emergency shutoff + tap-to-call (877) 587-3986 triage card
 * with transparent independent local plumbing referral disclosure.
 */
export default function EmergencyTriageBox({
  areaLabel = "Greater Houston, TX",
  stepOneTitle = "Step 1: Stop Active Water or Drain Flow",
  stepOneDetail = "Close your home's quarter-turn main shutoff valve (or fixture angle stop). During a sewer backup, pause all toilets, washers, and showers immediately and avoid chemical drain cleaners.",
  stepTwoDetail = "Call our 24/7 referral line to connect directly with an independent local plumbing professional serving your area—without national call-center delays.",
  ctaLabel = "Tap to Call (877) 587-3986 Now",
  phoneEvent = "phone_click_triage_box",
}: EmergencyTriageBoxProps) {
  return (
    <aside
      aria-label={`Emergency Plumbing Triage for ${areaLabel}`}
      className="mt-8 rounded-2xl border border-amber-400/40 bg-slate-900/95 p-5 text-white shadow-xl sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3.5">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>2-Step Emergency Triage · {areaLabel}</span>
        </div>
        <span className="font-mono text-xs font-semibold tabular-nums text-slate-300">
          24/7 Local Referral Line
        </span>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
          <p className="text-sm font-bold text-white">{stepOneTitle}</p>
          <p className="mt-1.5 text-xs leading-5 text-slate-300">{stepOneDetail}</p>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <div>
            <p className="text-sm font-bold text-amber-300">
              Step 2: Connect With an Independent Local Plumber
            </p>
            <p className="mt-1.5 text-xs leading-5 text-slate-200">{stepTwoDetail}</p>
          </div>

          <a
            href="tel:+18775873986"
            data-event={phoneEvent}
            aria-label={`Call PipeResque 24/7 referral line for ${areaLabel} at (877) 587-3986`}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-black text-slate-950 shadow-md shadow-amber-500/20 transition hover:bg-amber-400 active:scale-[0.98]"
          >
            <Phone className="h-4 w-4 shrink-0 fill-slate-950" aria-hidden="true" />
            <span>{ctaLabel}</span>
          </a>
        </div>
      </div>

      <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-slate-400">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300" aria-hidden="true" />
        <span>
          <strong className="text-slate-200">Transparent Referral Notice:</strong> PipeResque
          connects homeowners 24/7 with independent local plumbing professionals. All
          diagnostics, quotes, scheduling, licensing, and warranties are provided directly by
          the independent contractor.
        </span>
      </p>
    </aside>
  );
}
