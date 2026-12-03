# Օջախ (Ojakh)

A family recipe book: browse recipes, cook from a checklist, and find what to cook from what is in your pantry. One Expo (React Native) codebase runs as a website on Vercel and as iOS/Android apps.

Live site: https://ojakh-two.vercel.app

## Run it

```bash
npm install
npx expo start          # press w for the web, or scan the QR code with Expo Go
```

## Build the website

```bash
npx expo export --platform web   # writes the site to dist/
```

Vercel runs this on every push to `main` (see `vercel.json`).

## Where things are

| What | Where |
| --- | --- |
| Colours (light and dark) | `src/theme/colors.js` |
| Fonts | `src/theme/fonts.js` — Noto Serif Armenian (condensed) for headings, Noto Sans Armenian for text |
| Line art (dragonfly, sprigs, torn edges, dish drawings) | `src/components/ornaments.js` |
| Buttons, chips, recipe covers | `src/components/ui.js` |
| Screens | `src/screens/` |
| API client and admin password | `src/api/` |

The look is a botanical kitchen journal: aged paper, deep teal, olive, rust and gold, with a light/dark toggle in the header. Recipes without a photo show a drawing for their category.

## Backend and editing

Data comes from the `aghbyur` API (`https://aghbyur.vercel.app/ojakh`). On the web the site proxies `/ojakh/*` to it, so no CORS setup is needed.

Reading is open. Adding, editing and deleting ask for the admin password, which is the `OJAKH_ADMIN_KEY` environment variable of the aghbyur project on Vercel.

## Fonts on phones

The website loads the fonts from Google Fonts. The phone apps use the system font for now; to bundle the same fonts, install `@expo-google-fonts/noto-serif-armenian` and `@expo-google-fonts/noto-sans-armenian` and load them with `useFonts`.
