# Drive Oracle

Drive Oracle is a premium personal drive briefing app: **the private voice before arrival**.

When an iPhone connects to Apple CarPlay, an Apple Shortcuts automation can call a Vercel-hosted endpoint and speak a short personal briefing. The product is not a chatbot, motivational quote generator, productivity tool, native CarPlay UI, or therapy substitute. It is a private beta web MVP for testing the transition ritual and the briefing quality.

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification

```bash
npm run test
npm run typecheck
npm run lint
npm run build
```

## Environment Variables

`.env.example` contains every supported variable. Never commit `.env.local` or real secrets.

Local development:

```bash
OPENAI_API_KEY=
OPENAI_TEXT_MODEL=
OPENAI_TTS_MODEL=
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SHORTCUT_INSTALL_URL=
DRIVE_ORACLE_SHORTCUT_SECRET=
DRIVE_ORACLE_REQUIRE_SHORTCUT_SECRET=false
MOCK_BRIEFINGS_ENABLED=true
```

Preview/private beta on Vercel:

```bash
OPENAI_API_KEY=YOUR_OWNER_OPENAI_KEY
OPENAI_TEXT_MODEL=gpt-5.4-mini
OPENAI_TTS_MODEL=gpt-4o-mini-tts
NEXT_PUBLIC_APP_URL=https://YOUR-PREVIEW-DOMAIN.vercel.app
NEXT_PUBLIC_SHORTCUT_INSTALL_URL=https://www.icloud.com/shortcuts/YOUR_SHARED_SHORTCUT_ID
DRIVE_ORACLE_SHORTCUT_SECRET=YOUR_PRIVATE_SHORTCUT_TOKEN
DRIVE_ORACLE_REQUIRE_SHORTCUT_SECRET=true
MOCK_BRIEFINGS_ENABLED=false
```

Production/private beta:

```bash
OPENAI_API_KEY=YOUR_OWNER_OPENAI_KEY
OPENAI_TEXT_MODEL=gpt-5.4-mini
OPENAI_TTS_MODEL=gpt-4o-mini-tts
NEXT_PUBLIC_APP_URL=https://YOUR-DOMAIN.com
NEXT_PUBLIC_SHORTCUT_INSTALL_URL=https://www.icloud.com/shortcuts/YOUR_SHARED_SHORTCUT_ID
DRIVE_ORACLE_SHORTCUT_SECRET=YOUR_PRIVATE_SHORTCUT_TOKEN
DRIVE_ORACLE_REQUIRE_SHORTCUT_SECRET=true
MOCK_BRIEFINGS_ENABLED=false
UPSTASH_REDIS_REST_URL=YOUR_UPSTASH_URL
UPSTASH_REDIS_REST_TOKEN=YOUR_UPSTASH_TOKEN
```

Optional:

```bash
SENTRY_DSN=
VERCEL_ANALYTICS_ENABLED=false
```

Model availability varies by OpenAI account and project. If `OPENAI_TEXT_MODEL` or `OPENAI_TTS_MODEL` is blank, the app uses documented code defaults (`gpt-5.4-mini` and `gpt-4o-mini-tts`). Override them if your project uses different enabled models.

## Security Modes

### BYO OpenAI Key Mode

Send:

```http
Authorization: Bearer YOUR_OPENAI_API_KEY
```

The key is used only for that request. It is not stored, logged, or returned. This is prototype/advanced mode and is not the ideal consumer launch pattern.

### Owner Key Mode

If no `Authorization` header is provided, the server uses `OPENAI_API_KEY`.

For private beta deployments, protect owner mode:

```http
X-Drive-Oracle-Token: YOUR_SHORTCUT_SECRET
```

Set:

```bash
DRIVE_ORACLE_REQUIRE_SHORTCUT_SECRET=true
DRIVE_ORACLE_SHORTCUT_SECRET=YOUR_PRIVATE_SHORTCUT_TOKEN
```

Without this protection, a public deployment with an owner OpenAI key could be called by anyone and burn usage.

### Mock Mode

If no OpenAI key exists and `MOCK_BRIEFINGS_ENABLED=true`, `/api/briefing/text` returns a deterministic polished mock response with `"mock": true`.

In production, mock mode defaults to false unless explicitly enabled.

## Rate Limiting

The app supports Upstash Redis rate limiting when:

```bash
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

Limits:

- `/api/briefing/text`: 10 requests per minute per hashed identity
- `/api/briefing/audio`: 5 requests per minute per hashed identity

Identity includes hashed IP, endpoint path, and a hashed shortcut token or BYO key when present. Raw IPs and raw secrets are not used as rate-limit keys.

If Upstash is not configured, local development falls back to in-memory rate limiting. In-memory limiting is not durable on Vercel/serverless and should not be trusted for production protection.

## Vercel Deployment

1. Push the repo to GitHub.
2. Create a Vercel project.
3. Add environment variables. Use Sensitive Environment Variables for secrets where available.
4. Set `NEXT_PUBLIC_APP_URL` to the deployed domain.
5. Set `OPENAI_API_KEY` for owner mode.
6. Set `DRIVE_ORACLE_SHORTCUT_SECRET`.
7. Set `DRIVE_ORACLE_REQUIRE_SHORTCUT_SECRET=true`.
8. Set `MOCK_BRIEFINGS_ENABLED=false`.
9. Add Upstash Redis env vars for durable rate limiting.
10. Redeploy after changing env vars.
11. Test `/api/health`.
12. Test `/api/briefing/text` with curl.
13. Test Shortcut text mode.
14. Test in an actual car/CarPlay environment.

## Apple Shortcuts Setup

Drive Oracle works with Apple Shortcuts. The web app cannot install, edit, or access your Shortcut automatically. No Apple ID credentials are ever needed.

Easiest private-beta install path:

1. Build the Shortcut once on an iPhone.
2. Share it from Apple Shortcuts as an iCloud Shortcut link.
3. Put that link in `NEXT_PUBLIC_SHORTCUT_INSTALL_URL`.
4. Redeploy.
5. Users tap **Install starter** on `/shortcut`, approve Apple’s import screen, then paste the endpoint/token/body values shown by Drive Oracle.

The starter Shortcut should still use placeholders/import questions for domain and token. Do not bake real private secrets into a public shared Shortcut.

Manual fallback flow:

1. Automation: When CarPlay Connects.
2. Wait 2 or 3 seconds.
3. Get Contents of URL.
4. POST to `https://YOUR-DOMAIN.com/api/briefing/text?format=text`.
5. Headers:
   - `Content-Type: application/json`
   - `X-Drive-Oracle-Token: YOUR_SHORTCUT_SECRET` for owner mode
   - OR `Authorization: Bearer YOUR_OPENAI_API_KEY` for BYO mode
6. Body: JSON generated from the saved profile.
7. Speak Text using the returned text.

Speak Text with `format=text` is the reliable MVP path. JSON mode is useful for debugging. OpenAI TTS audio is experimental for Shortcuts until tested on-device.

For non-technical beta users, send them to `/shortcut` after they save a profile. The page has a beginner path, paste map, copyable setup pack, endpoint, headers, request body, and troubleshooting notes.

## API Examples

### A. Mock/local example

```bash
curl -X POST 'http://localhost:3000/api/briefing/text' \
  -H 'Content-Type: application/json' \
  --data '{"profile":{"name":"Alex","tone":"grounded","briefingLength":"30","preferredVoice":"marin"},"context":{"drivePurpose":"arriving home"}}'
```

### B. Owner mode with Shortcut token

```bash
curl -X POST 'https://YOUR-DOMAIN.com/api/briefing/text' \
  -H 'Content-Type: application/json' \
  -H 'X-Drive-Oracle-Token: YOUR_SHORTCUT_SECRET' \
  --data '{"profile":{"name":"Alex","tone":"grounded","briefingLength":"60","preferredVoice":"marin","currentFocus":"making one clean decision before the day accelerates"},"context":{"destination":"studio"}}'
```

### C. BYO OpenAI key mode

```bash
curl -X POST 'https://YOUR-DOMAIN.com/api/briefing/text' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_OPENAI_API_KEY' \
  --data '{"profile":{"name":"Alex","tone":"grounded","briefingLength":"30","preferredVoice":"marin"},"context":{"drivePurpose":"arriving home"}}'
```

### D. Shortcut-friendly text mode

```bash
curl -X POST 'https://YOUR-DOMAIN.com/api/briefing/text?format=text' \
  -H 'Content-Type: application/json' \
  -H 'X-Drive-Oracle-Token: YOUR_SHORTCUT_SECRET' \
  --data '{"profile":{"name":"Alex","tone":"grounded","briefingLength":"30","preferredVoice":"marin"},"context":{"destination":"office"}}'
```

This returns `text/plain`, so Shortcuts can send the response directly to Speak Text.

### E. Audio endpoint

```bash
curl -X POST 'https://YOUR-DOMAIN.com/api/briefing/audio' \
  -H 'Content-Type: application/json' \
  -H 'X-Drive-Oracle-Token: YOUR_SHORTCUT_SECRET' \
  --data '{"briefingText":"Your task today is not to become more intense. It is to become more exact.","voice":"marin"}' \
  --output briefing.mp3
```

## Privacy and Driving Safety

- No Apple ID username or password is requested.
- No Apple account login is automated.
- Profiles are stored locally in the browser for the MVP unless sent through the endpoint.
- Profile/context is sent to the backend only when generating a briefing or when the Shortcut calls the endpoint.
- BYO OpenAI keys are sent only for the request and are not stored server-side.
- Do not include highly sensitive personal information in the MVP profile.
- This is not therapy, medical advice, or crisis support.
- The app is audio-first and should not require reading while driving.
- If you are in immediate danger or crisis, contact local emergency support rather than relying on the app.

## Known Limitations

- Codex cannot edit Apple Shortcuts directly.
- No Apple ID credentials should ever be used.
- The web app does not create a native CarPlay UI.
- Speak Text is the reliable MVP route.
- OpenAI TTS audio through Shortcuts needs on-device testing.
- BYO API key in Shortcut is not ideal for consumer launch.
- The MVP stores profile data locally and has no database.
- Production-grade commercial usage needs auth, encrypted storage, usage metering, billing, and abuse monitoring.

See [docs/commercial-roadmap.md](docs/commercial-roadmap.md) and [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md).
