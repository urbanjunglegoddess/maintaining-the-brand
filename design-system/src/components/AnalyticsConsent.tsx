"use client";

import { useEffect, useState } from "react";
import { getConsent, onConsentChange, setConsent, type Consent } from "@design/lib/analytics/client";

/** Reads consent after mount so server and first client render agree. */
export function useConsent(): Consent | null {
  const [consent, setState] = useState<Consent | null>(null);
  useEffect(() => {
    setState(getConsent());
    return onConsentChange(setState);
  }, []);
  return consent;
}

/**
 * The only place consent is asked or changed. Unanswered means off, and the
 * workbook works the same either way.
 */
export function AnalyticsConsent() {
  const consent = useConsent();
  if (consent === null) return null;

  return (
    <section className="surface p-4" aria-labelledby="analytics-consent-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id="analytics-consent-title" className="text-[0.9375rem] font-semibold" style={{ color: "var(--text-primary)" }}>
            Anonymous usage counts {consent === "granted" ? "· on" : "· off"}
          </h2>
          <p className="measure mt-1 text-[0.8125rem]" style={{ color: "var(--text-secondary)" }}>
            If you opt in, we count steps like “saved a first answer” or “exported CSS” against a random id kept in
            this browser. Your answers, names, email and links are never sent. Turning this off deletes the id.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          {consent !== "granted" ? (
            <button type="button" className="btn btn-secondary" onClick={() => setConsent("granted")}>
              Opt in
            </button>
          ) : null}
          {consent !== "declined" ? (
            <button type="button" className="btn btn-secondary" onClick={() => setConsent("declined")}>
              {consent === "granted" ? "Turn off" : "No thanks"}
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
