"use client";

import { useState } from "react";

const steps = [
  {
    title: "Set up Twilio WhatsApp sandbox or Business Account",
    description:
      "In the Twilio Console, activate the WhatsApp sandbox (or connect your Business Account), note your sandbox phone number, and configure the sandbox to send incoming messages to a webhook."
  },
  {
    title: "Deploy this app to Vercel",
    description:
      "Use the provided deployment command or connect the repository to Vercel. Ensure the environment variables OPENAI_API_KEY and (optionally) TWILIO_AUTH_TOKEN are added under Project Settings → Environment Variables."
  },
  {
    title: "Configure the Twilio webhook URL",
    description:
      "Set the webhook for incoming WhatsApp messages to https://agentic-a171f166.vercel.app/api/whatsapp (or your deployment URL). Select the HTTP POST method."
  },
  {
    title: "Verify signature (recommended)",
    description:
      "Add TWILIO_AUTH_TOKEN to the Vercel project so each request can be validated. Without it, the webhook still works but cannot confirm authenticity."
  },
  {
    title: "Test and refine",
    description:
      "Send a message from your WhatsApp device to the sandbox number. Observe the AI response, adjust the agent instructions, and iterate until satisfied."
  }
];

export function IntegrationSteps() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  return (
    <section className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 shadow-2xl shadow-black/30">
      <h2 className="text-lg font-semibold text-white">
        WhatsApp integration checklist
      </h2>
      <ul className="mt-4 space-y-3">
        {steps.map((step, index) => {
          const expanded = expandedIndex === index;
          return (
            <li
              key={step.title}
              className="rounded-2xl border border-slate-800/80 bg-slate-950/40 px-4 py-3 text-sm text-slate-200 transition hover:border-slate-600/60"
            >
              <button
                type="button"
                className="flex w-full items-center justify-between gap-4 text-left"
                onClick={() => setExpandedIndex(expanded ? null : index)}
              >
                <span className="font-medium text-slate-50">{step.title}</span>
                <span className="text-xs uppercase tracking-[0.12em] text-slate-500">
                  {expanded ? "Hide" : "Show"}
                </span>
              </button>
              {expanded && (
                <p className="mt-3 text-sm leading-6 text-slate-300">
                  {step.description}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
