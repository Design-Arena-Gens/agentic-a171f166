"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import clsx from "clsx";

interface AgentPlaygroundProps {
  defaultPrompt: string;
  hasOpenAIKey: boolean;
}

interface HistoryEntry {
  role: "user" | "assistant";
  content: string;
}

const PROMPT_STORAGE_KEY = "whatsapp-agent-prompt";

export function AgentPlayground({
  defaultPrompt,
  hasOpenAIKey
}: AgentPlaygroundProps) {
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [message, setMessage] = useState(
    "Hi there! Do you have availability for a consultation next week?"
  );
  const [locale, setLocale] = useState("en-US");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const storedPrompt = window.localStorage.getItem(PROMPT_STORAGE_KEY);
    if (storedPrompt) {
      setPrompt(storedPrompt);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(PROMPT_STORAGE_KEY, prompt);
  }, [prompt]);

  const canSubmit = useMemo(
    () => !loading && message.trim().length > 0,
    [loading, message]
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message,
          contextPrompt: prompt,
          history,
          locale
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(
          data?.error?.message ||
            "Unable to generate a reply. Check the server logs for details."
        );
      }

      const json = await res.json();
      const reply = String(json.reply);
      setResponse(reply);
      setHistory((prev) => [
        ...prev,
        { role: "user", content: message },
        { role: "assistant", content: reply }
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error occurred");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setHistory([]);
    setResponse(null);
    setError(null);
  }

  return (
    <section
      className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-2xl shadow-black/40"
      aria-labelledby="playground-title"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold" id="playground-title">
            Agent Playground
          </h2>
          <div
            className={clsx(
              "rounded-full px-3 py-1 text-xs font-medium",
              hasOpenAIKey
                ? "bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/30"
                : "bg-amber-500/10 text-amber-200 ring-1 ring-amber-500/30"
            )}
          >
            {hasOpenAIKey ? "OpenAI connected" : "Fallback mode"}
          </div>
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-200">
              System instructions
            </span>
            <textarea
              className="min-h-[140px] rounded-2xl border border-slate-800 bg-slate-950/40 px-4 py-3 text-sm leading-6 text-slate-100 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/40"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Set the tone, escalation criteria, or business rules for this WhatsApp agent."
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-200">
              Test message
            </span>
            <textarea
              className="min-h-[90px] rounded-2xl border border-slate-800 bg-slate-950/40 px-4 py-3 text-sm leading-6 text-slate-100 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/40"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Type an incoming WhatsApp message to preview the agent reply."
              required
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-200">
              Preferred locale (optional)
            </span>
            <input
              className="rounded-2xl border border-slate-800 bg-slate-950/40 px-4 py-2 text-sm text-slate-100 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/40"
              value={locale}
              onChange={(event) => setLocale(event.target.value)}
              placeholder="en-US, es-ES, pt-BR, etc."
            />
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={!canSubmit}
              className={clsx(
                "rounded-2xl px-5 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                canSubmit
                  ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400 focus-visible:ring-emerald-300"
                  : "cursor-not-allowed bg-slate-800 text-slate-500"
              )}
            >
              {loading ? "Generating…" : "Generate reply"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-2xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/70"
            >
              Clear history
            </button>
          </div>
        </form>

        {error && (
          <p className="rounded-2xl border border-rose-700/50 bg-rose-900/30 px-4 py-3 text-sm text-rose-100">
            {error}
          </p>
        )}

        {response && (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-4 text-sm leading-6 text-emerald-100">
            <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-emerald-300">
              Agent reply
            </span>
            <p className="whitespace-pre-wrap pt-2">{response}</p>
          </div>
        )}

        {history.length > 0 && (
          <div className="rounded-2xl border border-slate-800 bg-slate-950/40 px-4 py-4 text-sm text-slate-200">
            <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-slate-400">
              Conversation history
            </span>
            <ul className="mt-3 flex flex-col gap-3">
              {history.map((entry, index) => (
                <li
                  key={`${entry.role}-${index}`}
                  className={clsx(
                    "rounded-2xl px-4 py-3",
                    entry.role === "user"
                      ? "bg-slate-800/60 text-slate-100"
                      : "bg-emerald-500/10 text-emerald-100"
                  )}
                >
                  <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-slate-400">
                    {entry.role === "user" ? "Contact" : "Agent"}
                  </span>
                  <p className="whitespace-pre-wrap pt-2 leading-6">
                    {entry.content}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
