import { AgentPlayground } from "@/components/AgentPlayground";
import { EnvWarning } from "@/components/EnvWarning";
import { IntegrationSteps } from "@/components/IntegrationSteps";
import { getEnv } from "@/lib/env";

export default function HomePage() {
  const env = getEnv();

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-12 px-5 py-12 text-slate-100">
      <header className="flex flex-col gap-4">
        <span className="inline-flex max-w-fit items-center gap-2 rounded-full border border-slate-700 bg-slate-950/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
          WhatsApp AI agent
        </span>
        <h1 className="text-4xl font-bold text-white md:text-5xl">
          Automate WhatsApp replies with confidence
        </h1>
        <p className="max-w-2xl text-base text-slate-300 md:text-lg">
          Configure the AI instructions, preview responses, and deploy a secure
          webhook that Twilio can call whenever new messages arrive. Connect
          your OpenAI key for dynamic answers or rely on custom fallback
          messaging.
        </p>
      </header>

      <EnvWarning
        hasOpenAIKey={Boolean(env.openAIApiKey)}
        hasTwilioToken={Boolean(env.twilioAuthToken)}
      />

      <div className="grid gap-8 xl:grid-cols-[1.75fr_1.25fr]">
        <AgentPlayground
          defaultPrompt={env.defaultPrompt}
          hasOpenAIKey={Boolean(env.openAIApiKey)}
        />
        <IntegrationSteps />
      </div>

      <section className="rounded-3xl border border-slate-800 bg-slate-950/40 p-6 text-sm text-slate-200 shadow-inner shadow-black/40">
        <h2 className="text-lg font-semibold text-white">
          Webhook reference
        </h2>
        <div className="mt-4 space-y-4">
          <div>
            <p className="text-slate-300">
              <span className="font-semibold text-slate-100">
                Endpoint:
              </span>{" "}
              <code className="rounded-lg bg-slate-900 px-2 py-1">
                /api/whatsapp
              </code>
            </p>
            <p className="mt-2 text-slate-400">
              Accepts `application/x-www-form-urlencoded` payloads from Twilio
              and returns TwiML with the agent reply. Signature validation is
              performed automatically when `TWILIO_AUTH_TOKEN` is present.
            </p>
          </div>
          <div>
            <p className="text-slate-300">
              <span className="font-semibold text-slate-100">
                Local test
              </span>{" "}
              (when tunneling with ngrok or Vercel CLI)
            </p>
            <pre className="mt-2 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/80 p-4 text-xs leading-5 text-slate-200">
{`curl -X POST http://localhost:3000/api/whatsapp \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "From=whatsapp:+14159998888" \\
  -d "WaId=14159998888" \\
  -d "Body=Hi there! Can I book a consultation?"
`}
            </pre>
          </div>
        </div>
      </section>
    </main>
  );
}
