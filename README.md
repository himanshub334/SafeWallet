# SafeWallet

A React Native (Expo + TypeScript) wallet client for the SecureLedger API. It demonstrates secure token storage, biometric step-up authentication, inactivity sign-out, protected screens, transfer confirmation, and resilient network/session handling.

> This is a portfolio starter, not a production banking application. The included app is an integration-ready client scaffold. Run it against a properly deployed and reviewed SecureLedger API. Certificate pinning, root/jailbreak detection, screenshot blocking, and device E2E need native build configuration and real-device verification; they are not claimed as completed or verified by this source-only scaffold.

## Stack
- Expo SDK 52, React Native, TypeScript, Expo Router
- `expo-secure-store` for refresh/access tokens
- `expo-local-authentication` for biometric prompts
- Zustand for in-memory session state
- Jest / React Native Testing Library
- Maestro starter flow

## Setup
```bash
npm install
cp .env.example .env
# Set EXPO_PUBLIC_API_URL to your HTTPS API base URL
npx expo start
```
For native device features:
```bash
npx expo prebuild
npx expo run:android
# or
npx expo run:ios
```

## API contract expected
This client targets the companion SecureLedger API routes:
- `POST /api/auth/login` -> `{ accessToken, refreshToken, tokenType }`
- `POST /api/auth/refresh` -> same response shape
- `POST /api/auth/logout` -> 204/200
- `GET /api/accounts` -> `[{ id, accountNumber, currency, balance }]`
- `GET /api/accounts/{id}/transactions` -> transaction array
- `POST /api/transfers` with `Idempotency-Key` -> transfer status

The API URL must use HTTPS outside local development. Configure server-side authorization and validation; the app is not a security boundary.

## Security notes / limitations
- Tokens are stored using iOS Keychain / Android Keystore-backed SecureStore. Do not log tokens or persist them in AsyncStorage.
- Access token is held in Zustand memory and refresh token is stored in SecureStore. The app currently stores the returned access token in SecureStore too to simplify restart persistence; remove that line if you want strictly memory-only access tokens.
- Biometric prompt is a local step-up UX gate. It does not replace server-side authentication or prove a user identity to the API.
- Inactivity timeout clears local tokens and calls logout best-effort.
- `expo-screen-capture` can prevent screenshots on supported native builds; verify platform behavior and OS versions.
- Certificate pinning is not implemented by ordinary JavaScript `fetch`. Implement native pinning in a custom Expo config plugin / native networking layer (e.g. OkHttp CertificatePinner on Android and URLSession trust evaluation on iOS), pin leaf or SPKI with backup pins, and test rotation before release. Do not ship placeholder pins.
- Root/jailbreak detection is not a guarantee. Add a reviewed native detector and treat it as a risk signal, not proof.
- Never disable TLS certificate validation. Do not add `rejectUnauthorized: false` or trust-all code.
- No real credentials or secrets are included.

## MASVS review checklist
See `docs/OWASP-MASVS-CHECKLIST.md` for controls, threat coverage, limitations, and device verification tasks.

## Tests
```bash
npm test
npm run typecheck
```
Maestro starter:
```bash
maestro test .maestro
```
Run E2E only after installing a development build on a device/emulator and supplying test accounts.

## Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit: SafeWallet secure mobile client"
git branch -M main
git remote add origin https://github.com/himanshub334/safewallet.git
git push -u origin main
```
