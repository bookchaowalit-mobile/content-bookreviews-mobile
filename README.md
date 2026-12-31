# BookEverything

A personal reading tracker built with Expo Router: add books, track reading
progress page-by-page, rate what you've finished, and see a running library.
All data is local (`AsyncStorage`) — no backend.

## Screens

| Route | What it is |
|---|---|
| `/(tabs)` (Library) | Your books, filterable by status (tap a count chip) with title/author search |
| `/(tabs)/stats` | Aggregate stats — total books, pages read, etc. |
| `/(tabs)/profile` | Profile tab |
| `/add` | Add a book (title, author, pages, status, rating) |
| `/book/[id]` | Book detail — status switcher, progress bar with -10/+10/+50 page buttons, tappable star rating, delete |

## Notes from a recent audit pass

**The app had apparently never actually been run.** `npx expo start`
failed immediately — `expo-asset`, a package Expo's own Metro config
requires unconditionally regardless of target platform, was never
installed. Fixing that surfaced a second missing package,`expo-font`,
required by `@expo/vector-icons` (used on every screen). `npx expo
install --check` then found three more dependencies out of sync with the
installed Expo SDK, the most significant being
`@react-native-async-storage/async-storage@2.2.0` against an expected
`1.23.1` — a major-version gap in the library this app's entire
persistence layer depends on. Fixed all of it (`expo install
expo-asset expo-font` + `expo install --fix`); verified by actually
bundling and serving the app (`expo start --web`) — real title, no
bundler errors. There was also no `package-lock.json` committed at all,
so even `npm install` alone was never fully reproducible before this
pass.

Also found:

- **A full, byte-identical duplicate of the entire project** nested at
  `bookreviews/` — same `app/`, same `package.json`, same every file,
  tracked in git (15 files). Almost certainly `npx create-expo-app` (or
  similar) run inside the repo instead of elsewhere. Removed.
- TypeScript had never been checked with `@types/react` installed at
  all — `strict: true` is set in `tsconfig.json`, but every file was
  silently failing with implicit-`any` errors that nobody had seen. Fixed
  by adding `@types/react` at the version Expo 52 itself declares. Once
  the noise cleared, one real bug remained underneath: the Library tab's
  icon used `Ionicons name="books"`, which isn't a valid icon name
  (`"book"` is) — TypeScript's own suggestion, once it could actually run.
- ESLint had never been configured either — `expo lint` did its
  first-run setup, which then caught one real unused import
  (`TouchableOpacity` in the profile screen).
- `app.json` references `./assets/icon.png`, but no `assets/` directory
  exists anywhere in the repo. Didn't block `expo start --web` in this
  pass, but would very likely block a real iOS/Android build (EAS Build
  requires the configured icon to exist). Icon files have since been
  added under `assets/`.

Cleared what `npm audit fix` could reach; the remaining findings are all
inside Expo's own build tooling (`@expo/prebuild-config` → `node-tar`,
`postcss`) and need an Expo SDK major bump to clear, not attempted in that
pass (done later: the app is now on Expo SDK 58).

## Development

```bash
npm ci
npm run web       # or: npm run ios / npm run android
npm run validate  # expo lint + tsc --noEmit + jest
npx expo export --platform android --output-dir dist   # bundle smoke check
```

All tests run in Jest with the SDK 58 `jest-expo` preset (`npm test`).
`lib/books.test.ts` and `lib/notes.test.ts` cover the pure logic in
`lib/books.ts`; the tests under `__tests__/` exercise storage
add/update/delete, completion dates, refusal to overwrite unreadable data,
write failures, the real Library screen with its `BookProvider`
(loading, persisted books, search, filters and navigation), and the notes
editor on the book detail screen. Only native
storage, font icons and router navigation are mocked.

CI (`.github/workflows/ci.yml`) calls the shared
`bookchaowalit/platform-ci-workflows` v1.1.1 (pinned by SHA): `npm ci`, lint,
typecheck, Jest with a line-coverage gate (58%, measured 2026-10-23), the
Android JS bundle export, and the security scans (gitleaks, Semgrep,
OSV-Scanner, Trivy). Nothing is masked: `osv-scanner.toml` and `.trivyignore`
list no exceptions. The npm `overrides` in `package.json` move `glob`,
`minimatch` and `parse5` inside Jest/Expo tooling to fixed releases.
EAS / Expo cloud builds are not run in CI (they need the owner's Expo
account). See `PRODUCT.md` for what the app does and `docs/UPGRADE-PLAN.md`
for the backlog.
