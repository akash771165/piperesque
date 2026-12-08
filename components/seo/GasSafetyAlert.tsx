import { AlertTriangle, Phone, ShieldAlert } from "lucide-react";

export interface GasSafetyAlertProps {
  /** Optional custom heading override for specific gas service pages. */
  heading?: string;
  /** Optional Houston neighborhood or city context label. */
  areaLabel?: string;
  /** Optional extra wrapper classes. */
  className?: string;
}

/**
 * High-visibility gas odor safety protocol alert warning visitors to evacuate
 * and contact CenterPoint Energy or 911 BEFORE calling a plumber.
 */
export default function GasSafetyAlert({
  heading = "Smell Natural Gas? Evacuate First & Call CenterPoint Energy Before Calling a Plumber",
  areaLabel = "Greater Houston, TX",
  className = "",
}: GasSafetyAlertProps) {
  return (
    <section
      role="alert"
      aria-labelledby="gas-safety-alert-heading"
      className={`rounded-2xl border-2 border-red-300 bg-red-50 p-5 text-slate-900 shadow-xs sm:p-6 ${className}`.trim()}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold uppercase tracking-wider text-red-700">
            Critical Gas Odor Safety Protocol · {areaLabel}
          </p>

          <h2
            id="gas-safety-alert-heading"
            className="mt-1 text-xl font-black leading-snug text-slate-950 sm:text-2xl"
          >
            {heading}
          </h2>

          <p className="mt-2.5 text-sm leading-6 text-slate-800 sm:text-base">
            If you smell a rotten-egg (sulfur) odor, hear hissing near a gas
            water heater, or suspect a natural gas leak,{" "}
            <strong className="font-bold text-slate-950">
              do not request plumbing service until the property is evacuated
              and cleared by your gas utility.
            </strong>
          </p>

          <ol className="mt-4 grid gap-3 sm:grid-cols-3">
            <li className="rounded-xl border border-red-200 bg-white p-3.5">
              <p className="text-xs font-extrabold uppercase tracking-wide text-red-700">
                1. Evacuate Immediately
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-700">
                Get everyone and pets outside right away. Do not flip light
                switches, unplug appliances, light matches, start vehicles in an
                attached garage, or touch the water heater dial.
              </p>
            </li>

            <li className="rounded-xl border border-red-200 bg-white p-3.5">
              <p className="text-xs font-extrabold uppercase tracking-wide text-red-700">
                2. Call CenterPoint Energy / 911
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-700">
                From a safe distance outside, call{" "}
                <a
                  href="tel:+17136592111"
                  className="font-bold text-red-700 underline decoration-red-400 underline-offset-2 hover:text-red-800"
                >
                  CenterPoint Energy (713-659-2111)
                </a>{" "}
                or <strong className="text-slate-950">911</strong> to isolate
                and secure the gas supply.
              </p>
            </li>

            <li className="rounded-xl border border-slate-200 bg-white p-3.5">
              <p className="text-xs font-extrabold uppercase tracking-wide text-slate-900">
                3. Then Call a Licensed Plumber
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-700">
                Once the utility shuts off or red-tags the line and confirms the
                area is safe, call{" "}
                <a
                  href="tel:+18775873986"
                  data-event="phone_click_service"
                  className="font-bold text-blue-700 underline decoration-blue-400 underline-offset-2 hover:text-blue-800"
                >
                  (877) 587-3986
                </a>{" "}
                for referral to an independent licensed Houston plumber for
                pressure testing and repair.
              </p>
            </li>
          </ol>

          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-red-200/80 pt-3.5 text-xs text-slate-700">
            <span className="inline-flex items-center gap-1.5 font-semibold text-red-800">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              No gas odor—just cold water or a pilot light out?
            </span>
            <a
              href="tel:+18775873986"
              data-event="phone_click_service"
              className="inline-flex items-center gap-1.5 font-bold text-blue-800 hover:underline"
            >
              <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Call (877) 587-3986 for 24/7 local plumber referral</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
