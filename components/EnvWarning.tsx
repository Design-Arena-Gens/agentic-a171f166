"use client";

import clsx from "clsx";

interface EnvWarningProps {
  hasOpenAIKey: boolean;
  hasTwilioToken: boolean;
}

export function EnvWarning({
  hasOpenAIKey,
  hasTwilioToken
}: EnvWarningProps) {
  if (hasOpenAIKey && hasTwilioToken) {
    return null;
  }

  return (
    <div className="rounded-3xl border border-amber-500/40 bg-amber-500/10 px-6 py-4 text-sm text-amber-50">
      <h2 className="text-base font-semibold text-amber-200">
        Environment checklist
      </h2>
      <ul className="mt-2 space-y-2">
        <li
          className={clsx(
            "flex items-center gap-2 rounded-2xl px-3 py-2",
            hasOpenAIKey ? "bg-emerald-500/10" : "bg-amber-500/10"
          )}
        >
          <span className="text-xs font-semibold uppercase tracking-[0.12em]">
            OPENAI_API_KEY
          </span>
          <span className="text-slate-100">
            {hasOpenAIKey
              ? "Detected. Agent can generate AI replies."
              : "Missing. Using fallback responses until provided."}
          </span>
        </li>
        <li
          className={clsx(
            "flex items-center gap-2 rounded-2xl px-3 py-2",
            hasTwilioToken ? "bg-emerald-500/10" : "bg-amber-500/10"
          )}
        >
          <span className="text-xs font-semibold uppercase tracking-[0.12em]">
            TWILIO_AUTH_TOKEN
          </span>
          <span className="text-slate-100">
            {hasTwilioToken
              ? "Detected. Incoming webhook signatures will be validated."
              : "Optional but recommended for verifying Twilio webhooks."}
          </span>
        </li>
      </ul>
    </div>
  );
}
