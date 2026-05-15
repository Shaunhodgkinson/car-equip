# Production Checklist

## Local Build

- [ ] `npm install` completes.
- [ ] `npm run test` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npm run lint` passes.
- [ ] `npm run build` passes.
- [ ] `/` loads on desktop and mobile viewport.
- [ ] `/setup` saves a profile to localStorage.
- [ ] `/test` generates a mock briefing without an OpenAI key.

## Environment Variables

- [ ] `NEXT_PUBLIC_APP_URL` matches the deployed domain.
- [ ] `NEXT_PUBLIC_SHORTCUT_INSTALL_URL` is set if using a shared starter Shortcut.
- [ ] `OPENAI_API_KEY` is set for owner mode.
- [ ] `OPENAI_TEXT_MODEL` is set to an enabled text model or left blank for the app default.
- [ ] `OPENAI_TTS_MODEL` is set to an enabled TTS model or left blank for the app default.
- [ ] `DRIVE_ORACLE_SHORTCUT_SECRET` is set.
- [ ] `DRIVE_ORACLE_REQUIRE_SHORTCUT_SECRET=true` in production owner mode.
- [ ] `MOCK_BRIEFINGS_ENABLED=false` in production unless intentionally testing mock mode.
- [ ] `.env.local` and real secrets are not committed.

## API Security

- [ ] Owner mode rejects missing or wrong `X-Drive-Oracle-Token`.
- [ ] BYO mode accepts `Authorization: Bearer YOUR_OPENAI_API_KEY`.
- [ ] BYO keys are not stored or logged server-side.
- [ ] `/api/briefing/text` returns structured JSON by default.
- [ ] `/api/briefing/text?format=text` returns `text/plain`.
- [ ] `/api/briefing/audio` returns `audio/mpeg` when configured.
- [ ] Payload limits reject oversized bodies.
- [ ] Error responses use the safe `{ "error": { "code", "message" } }` shape.

## Shortcut Setup

- [ ] Recommended Shortcut uses `format=text`.
- [ ] Starter Shortcut import link opens Apple’s Shortcuts import screen, if configured.
- [ ] Shortcut sends `Content-Type: application/json`.
- [ ] Shortcut sends `X-Drive-Oracle-Token` for owner mode or `Authorization` for BYO mode.
- [ ] Shortcut body includes saved profile and current context.
- [ ] Speak Text reads the returned text without dictionary parsing.

## OpenAI Usage and Spend

- [ ] Owner OpenAI key has budget limits or usage alerts.
- [ ] Upstash Redis rate limiting is configured for production.
- [ ] Model names are confirmed available in the OpenAI project.
- [ ] Real API responses are checked for tone and duration.

## Privacy

- [ ] No Apple ID credentials are requested.
- [ ] No Apple login is automated.
- [ ] Privacy page matches deployed data handling.
- [ ] Users are warned not to include highly sensitive data in MVP profiles.
- [ ] BYO key limitations are clearly explained.

## Driving Safety

- [ ] The app is audio-first.
- [ ] Shortcut flow does not require reading while driving.
- [ ] Briefings do not ask the user to read, type, tap, or check a phone while driving.
- [ ] Crisis and emergency disclaimer is present.

## Vercel Deployment

- [ ] Vercel project is connected to the repo.
- [ ] Sensitive environment variables are marked appropriately.
- [ ] Deployment is redeployed after env changes.
- [ ] `/api/health` returns healthy JSON.
- [ ] Production domain is reflected in `/shortcut` copy blocks.

## On-Device CarPlay Test

- [ ] CarPlay automation fires on connect.
- [ ] 2-3 second wait allows network readiness.
- [ ] Text endpoint returns quickly enough.
- [ ] Speak Text audio is understandable.
- [ ] TTS audio endpoint is tested separately before use in Shortcut.

## Known Limitations

- [ ] No native CarPlay UI is provided.
- [ ] No server-side profile database exists.
- [ ] No account billing or usage metering exists.
- [ ] In-memory rate limiting is local-only and not production protection.

## Launch Blockers

- [ ] Missing owner endpoint secret in production.
- [ ] Missing OpenAI budget controls.
- [ ] Missing durable rate limiting for a public beta.
- [ ] Briefing copy feels generic, motivational, or fake-wise.
- [ ] Shortcut text mode has not been tested on-device.

## Future Commercial Requirements

- [ ] User accounts
- [ ] Sign in with Apple
- [ ] Encrypted profile storage
- [ ] Encrypted key vault if BYO keys remain
- [ ] Usage metering and quotas
- [ ] Stripe or app billing
- [ ] Account deletion/export
- [ ] Admin and abuse monitoring
- [ ] Native iOS app and Keychain storage
- [ ] App Intents and App Shortcuts donation
