# SafeWallet — OWASP MASVS-oriented review checklist

This is a practical review worksheet, not a certification or claim of MASVS compliance.

| Area | Control / implementation direction | What it helps protect | Limitation / verification |
|---|---|---|---|
| MASVS-STORAGE | Store refresh/access credentials in iOS Keychain / Android Keystore-backed Expo SecureStore | Reduces exposure from casual file inspection and backups | Device compromise, runtime instrumentation and unlocked-device attacks remain possible |
| MASVS-AUTH | Password login plus local biometric step-up for sensitive actions | Adds a local user-presence check | Biometrics are not sent to the server and do not replace server authorization |
| MASVS-NETWORK | HTTPS-only API base URL | Protects transport when TLS is correctly configured | Does not pin a certificate; JavaScript fetch uses native platform TLS trust |
| MASVS-NETWORK | Native certificate/public-key pinning is a release requirement | Can reduce risk from a compromised/untrusted CA path | Must implement native Android/iOS trust evaluation, include backup pins, test rotations and failure modes |
| MASVS-PLATFORM | Screen-capture prevention requested through Expo ScreenCapture | Reduces screenshots/recording on supported platforms | OS behavior varies; app-switcher snapshots need physical-device validation |
| MASVS-RESILIENCE | Root/jailbreak signal integration is a release requirement | Can inform risk-based warnings or step-up policy | Detection is bypassable and must not be treated as proof of safety |
| MASVS-AUTH | Inactivity timeout clears local tokens | Reduces exposure after unattended sessions | Server-side refresh-token revocation/expiry remains essential |
| MASVS-CRYPTO | No custom cryptography; platform secure storage and TLS | Avoids ad-hoc crypto implementations | Signing keys, server key rotation and cryptographic policy belong to backend/operations |
| MASVS-CODE | No token logging; typed API boundaries; error messages avoid raw response dumps | Reduces accidental data leakage | Add static analysis, secret scanning and release log review |

## Release gates
- [ ] Implement and review native certificate pinning for Android and iOS; include backup pins and a documented rotation plan.
- [ ] Integrate a maintained native root/jailbreak risk library; decide warn/block policy and test false positives.
- [ ] Verify app-switcher privacy and screenshot blocking on supported physical devices.
- [ ] Confirm tokens never appear in logs, crash reports, analytics, screenshots or clipboard.
- [ ] Verify biometric cancel/failure/fallback flows on multiple devices.
- [ ] Test offline, timeout, expired refresh token, API 401/403/429/5xx, and retry after uncertain transfer outcome.
- [ ] Ensure idempotency keys are persisted for a pending transfer attempt until the server confirms the outcome.
- [ ] Perform MASVS-based manual review and independent penetration testing before production.
