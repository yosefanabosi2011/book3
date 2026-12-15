# Kitabi mobile app (Expo)

Arabic (RTL) app for exchanging or donating books of any kind. Expo SDK 58 + Expo Router.

```bash
npm install            # from the repo root
npm run dev:mobile     # starts Expo, scan the QR with Expo Go
```

Demo account: `demo@kitabi.app` / `123456`.

## Status
- All data (accounts, books, requests, chats) is stored locally on the device with AsyncStorage.
- No backend is connected yet. State lives in `src/store/app-context.tsx`; it is the one place to swap for API calls.
