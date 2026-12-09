# Repository Guide

## Scope

- This is an Expo and React Native app with web support.
- It uses TypeScript, React Navigation, Redux Toolkit, NativeWind, and Supabase.
- Redux includes offline-first persistence and sync middleware.
- npm is the package manager. `package-lock.json` is tracked.
- This file is the source of truth for agent guidance.
- Treat `package.json` scripts as the source of truth for commands.

## Layout

- `App.tsx` is the application root.
- `screens/` contains screen components.
- `navigation/` contains navigators, linking, and platform navigation variants.
- `components/` contains shared UI and feature components.
- `context/` and `hooks/` contain providers and reusable hooks.
- `redux/` contains the store, slices, selectors, and offline sync middleware.
- `services/` contains API and domain services.
- `platform/` contains adapters for date/time, dialogs, feedback, media, and sharing.
- `utils/`, `config/`, and `constants/` contain shared application code.
- `supabase/` contains migrations and the `notify-chat-message` Edge Function.
- `public/` contains the static web landing content.
- `docs/` contains design, launch, deployment, and verification notes.
- `__tests__/` contains 43 tracked Jest test files.
- `e2e/` contains Playwright web tests. Configuration is in `playwright.config.ts`.
- Native `ios/` and `android/` folders are not tracked.

## Architecture

- The app is offline-first. User actions update Redux right away and are saved to AsyncStorage.
- `redux/syncMiddleware.ts` pushes those changes to the backend in the background.
- Failed syncs are queued with `addToPendingSync` (`utils/storage.ts`) for later retry.
- Foreign-key retries use exponential backoff (500 ms, 1 s, 2 s).
- Redux slices are in `redux/slices/`: challenges, participants, checkins, profile, badges, and chat.
- Slices load saved data on app start through async thunks such as `loadChallengesFromStorage`.
- AsyncStorage keys are defined in `utils/storage.ts`. Reuse them; do not invent new key strings.
- `App.tsx` nests providers: `GestureHandlerRootView` > Redux `Provider` > `ThemeProvider` > `AuthProvider` > `MembershipProvider` > `AIConsentProvider`.
- Theme colors and light/dark mode come from `theme/ThemeContext.tsx`.
- Follow `docs/DESIGN_GUIDE.md` for typography, color, motion, and component patterns.
- Chat uses Supabase realtime (`postgres_changes`) with a polling fallback.
- Deep links are configured in `navigation/linking.ts`.

## Key files

- `lib/supabase.ts`: Supabase client. `config/api.ts`: API and Supabase config.
- `utils/storage.ts`: AsyncStorage keys, load/save helpers, `clearUserData()`.
- `utils/dateUtils.ts`: dates and challenge status. `utils/streakUtils.ts`: streaks.
- `utils/notifications.ts`: notification scheduling and permissions.
- `utils/imageUpload.ts`: Supabase Storage image upload and delete.
- `utils/chatUtils.ts`: read receipts, message grouping, date separators.
- `utils/pendingInvite.ts`: in-memory invites for unauthenticated deep links.

## Adding features

- New screen: add it under `screens/`, register it in `navigation/RootNavigator.tsx`, and add it to `RootStackParamList` in `types/index.ts`.
- New Redux state: add a slice in `redux/slices/`, register it in the store, and add synced actions to `redux/syncMiddleware.ts`.
- New API endpoint: it belongs in the separate backend repository. Keep request and response shapes compatible.

## Install and Run

- Install documented dependencies with `npm install`.
- CI installs locked dependencies with `npm ci`.
- Start Expo with `npm start`.
- Run the iOS local development build with `npm run ios` or `npx expo run:ios`.
- Run the Android local development build with `npm run android` or `npx expo run:android`.
- Start the web app with `npm run web`.
- Build the web export with `npm run build:web`.
- Do not use Expo Go.
- Run `npx expo prebuild --clean` only when needed, and never to overwrite committed native folders.

## Checks

- Type-check with `npm run typecheck`.
- Run Jest with `npm test` (`npm run test:ci` runs serially, `npm run test:watch` watches).
- Run Playwright web tests with `npm run test:e2e`.
- The E2E script exports web with placeholder environment values before Playwright.
- Check the web bundle with `npm run export:ci:web`.
- Check the iOS bundle with `npm run export:ci:ios`.
- Check the Android bundle with `npm run export:ci:android`.
- There is no lint script or lint configuration.
- Prettier is a development dependency only. There is no Prettier script or configuration.
- Pull-request CI runs typecheck, Jest, all three exports, and Playwright web E2E.

## Code Style

- Keep TypeScript strict. Do not weaken compiler settings.
- Use functional components and hooks.
- Prefer named exports for new code. Many existing files use default exports; keep the file's existing export style unless the task asks for a change.
- Reuse existing components, hooks, utilities, and patterns before adding abstractions.
- Do not add dependencies without a clear need.
- Avoid unrelated rewrites and formatting churn.
- Name screens `PascalCaseScreen.tsx`.
- Name components `PascalCase.tsx`.
- Name Redux slices `camelCaseSlice.ts` and utilities `camelCase.ts`.
- Use NativeWind `className` for most styling. Follow existing exceptions.

## UX and Accessibility

- Follow Don Norman's principles: clear signifiers and immediate, specific feedback.
- Use constraints and safe defaults. Prevent errors and provide recovery paths.
- Design idle, loading, success, error, empty, and disabled states.
- Use skeleton loaders for page or content loading.
- Use spinners only inside buttons.
- Meet WCAG 2.2 AA for new and changed UI.
- Provide correct labels, roles, states, and focus order.
- Preserve sufficient contrast and text scaling or Dynamic Type.
- Respect reduced-motion settings.
- Use accessible touch target sizes.

## Testing

- Add a regression test for every bug fix.
- Add integration tests across components, storage, and services when behavior crosses layers.
- Add end-to-end coverage for critical flows.
- Run the relevant repository checks before opening a PR.
- For native UI work, test local builds in the iOS Simulator and Android emulator.
- For web UI work, test with Playwright at mobile, tablet, and desktop widths.
- Record exactly what was verified and what was not.

## Safety

- Never print, commit, or expose secrets or `.env` values.
- Never change production data.
- Get approval before destructive migrations.
- Coordinate database migrations carefully with corresponding backend changes.
- Unless the human explicitly asks, do not change signing, bundle IDs, provisioning, or store configuration.
- Do not run `eas build`, `eas submit`, or `eas update` unless a human explicitly asks.
- A push to `main` triggers production iOS and Android builds and store submission.

## Git and Reviews

- Create one new branch per task.
- Never push to `main`, force-push, merge, deploy, or publish.
- Keep each change focused on the requested task.
- PR descriptions must state what was verified and what was not.
- Include before-and-after screenshots for visual changes.
- Keep screenshots free of secrets and private data.
