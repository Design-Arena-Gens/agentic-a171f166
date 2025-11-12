## WhatsApp Auto-Reply Agent

AI-powered Next.js control panel and webhook for responding to WhatsApp messages through Twilio. Configure instructions, preview answers, and deploy directly to Vercel.

### Tech Stack

- Next.js 14 with the App Router
- React 18 + TypeScript
- OpenAI responses with graceful fallbacks
- Twilio-compatible webhook (TwiML responses + optional signature validation)

---

### 1. Local Development

```bash
npm install
npm run dev
# -> http://localhost:3000
```

Create `.env.local` and populate the variables from `.env.example`.

| Variable | Required | Notes |
| --- | --- | --- |
| `OPENAI_API_KEY` | ✅ | Enables AI replies. Without it the agent serves configurable fallback messages. |
| `AGENT_DEFAULT_PROMPT` | ⛔ | Custom default instructions (optional). |
| `AGENT_FALLBACK_REPLIES` | ⛔ | Comma-separated canned replies used when the AI call fails. |
| `TWILIO_AUTH_TOKEN` | ⛔ | Enables HMAC signature verification for incoming webhooks. |

When testing Twilio locally, expose your dev server with `vercel dev`, `vercel tunnel`, `ngrok`, etc.

---

### 2. Twilio WhatsApp Setup

1. **Activate WhatsApp sandbox (or use your Business Account).**
2. **Configure the inbound webhook** to point to `/api/whatsapp` on your deployment URL.
3. **Select HTTP POST** and `application/x-www-form-urlencoded` in Twilio.
4. **Add `TWILIO_AUTH_TOKEN`** to Vercel environment variables to validate signatures (recommended).

The webhook returns compliant TwiML:

```bash
curl -X POST http://localhost:3000/api/whatsapp \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "From=whatsapp:+14155551234" \
  -d "WaId=14155551234" \
  -d "Body=Hi! Are you available tomorrow?"
```

---

### 3. Deploy to Vercel

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-a171f166
```

Add the same environment variables in **Vercel → Settings → Environment Variables** before deploying. After deployment finishes, Twilio can call:

```
https://agentic-a171f166.vercel.app/api/whatsapp
```

Verify DNS propagation:

```bash
curl https://agentic-a171f166.vercel.app
```

---

### Project Structure

```
app/
  api/
    simulate/route.ts   # Playground API for testing prompts
    whatsapp/route.ts   # Twilio webhook -> TwiML replies
  layout.tsx
  page.tsx              # UI control center
components/
  AgentPlayground.tsx   # Client-side simulator
  EnvWarning.tsx        # Environment variable checklist
  IntegrationSteps.tsx  # Collapsible setup guide
lib/
  agent.ts              # OpenAI integration + fallbacks
  env.ts                # Environment parsing & defaults
  twilio.ts             # Signature validation
```

---

### Testing Notes

- The UI’s “Agent Playground” calls `/api/simulate` to preview replies.
- When `OPENAI_API_KEY` is missing, responses fall back to rotating canned messages.
- Signature validation is skipped when `TWILIO_AUTH_TOKEN` is unset to simplify local development.
