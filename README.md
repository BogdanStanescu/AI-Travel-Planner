<div align="center">

<img src="public/favicon.svg" alt="" width="64" height="64">

# AI Travel Planner

Hotels and a day-by-day plan for any trip, written by Gemini and saved at its own link.

[![CI](https://github.com/BogdanStanescu/AI-Travel-Planner/actions/workflows/ci.yml/badge.svg)](https://github.com/BogdanStanescu/AI-Travel-Planner/actions/workflows/ci.yml)

[Live demo](https://ai-travel-planner-ten-mauve.vercel.app) · [How it works](#how-it-works) · [Key decisions](#key-decisions-and-trade-offs) · [Run it locally](#run-it-locally)

Case study: [bogdanstanescu.com/projects/ai-travel-planner](https://bogdanstanescu.com/projects/ai-travel-planner) · Crafted with ❤️ by [Bogdan Stanescu](https://bogdanstanescu.com)

</div>

Tell it where you are going, for how many days, on what budget and with whom, and it plans the trip: four hotels and a day-by-day itinerary written by Gemini, with a photo or a pinned map for every stop. Each trip is saved to Firestore and opens on its own URL. It is a React and TypeScript single-page app with one Vercel serverless function, and it runs on free tiers only.

**Live demo:** [ai-travel-planner-ten-mauve.vercel.app](https://ai-travel-planner-ten-mauve.vercel.app)

![A generated three-day trip to Lisbon: a photo of Praça do Comércio, two hotels with prices and ratings, and a day-by-day itinerary with photos, travel times and best times to visit](docs/trip.png)

<details>
<summary>The trip form</summary>

![The trip form: destination autocomplete, number of days, budget and group size](docs/form.png)

</details>

Where to look first:

- The Gemini key lives only in a serverless function and never ships in the bundle ([decision 1](#key-decisions-and-trade-offs)).
- A Wikipedia photo only counts if the article sits within 2 km of the place. Otherwise the card shows a pinned map ([decision 3](#key-decisions-and-trade-offs)).
- Each decision names what it costs, and [What's next](#whats-next) lists the fixes.
- CI runs 75 tests, lint and a production build on every push to `main` and every pull request.

## Contents

- [What it does](#what-it-does)
- [How it works](#how-it-works)
- [Key decisions and trade-offs](#key-decisions-and-trade-offs)
- [Keys and cost](#keys-and-cost)
- [Run it locally](#run-it-locally)
- [Tests and CI](#tests-and-ci)
- [What's next](#whats-next)

## What it does

1. **Pick a destination.** The field searches cities and regions as you type, through the free Open-Meteo geocoding API. The form is at `/` and `/create-trip`.
2. **Set the trip.** Enter 1 to 10 days, choose a budget (Cheap, Moderate or Expensive) and who is travelling: Just Me (1 Person), Couple (2 People), Family (3 to 5 People) or Friends (5 to 10 People).
3. **Generate.** Generate Trip stays disabled until all four answers are in. A click posts them to the `/api/generate-trip` serverless function, which sends one prompt to Gemini, and the button reads "Planning your trip..." until it answers.
4. **Save and open.** The answers and the plan are saved to Firestore as one document under a new UUID, and the app opens `/view-trip/<id>`, which shows:

- **Header:** a Wikipedia photo of the destination, its name, and the days, budget and group size.
- **Hotels:** four cards with a photo (or a map pinned on the hotel), name, address, price and rating. Each opens a Google Maps search for the hotel.
- **Places to Visit:** a timeline per day under the day's title. Each stop has a photo or map, two or three short paragraphs, badges for best time to visit, travel time, ticket price and rating, and a Navigate button that opens Google Maps.

If generation or the save fails, a toast reads "Error generating trip" and the form keeps its answers. An unknown ID shows "No trip found!". There is no sign-in, so anyone with the URL can open the trip.

## How it works

The browser serves the form and the trip page. One serverless function holds the Gemini key, and everything else is called from the browser with no key.

```mermaid
flowchart TD
    Form["Create-trip form"]
    Geocoding["Open-Meteo geocoding<br/>free, no key"]
    Function["/api/generate-trip<br/>Vercel serverless function"]
    Gemini["Gemini API<br/>gemini-3.1-flash-lite, free tier"]
    Firestore[("Firestore<br/>AITrips collection")]
    Trip["Trip page"]
    Wikipedia["Wikipedia API<br/>free, no key"]
    Map["OpenStreetMap tiles<br/>free, no key"]

    Form -->|"destination suggestions"| Geocoding
    Form -->|"destination, days, budget, travellers"| Function
    Function -->|"prompt and response schema, with the server-side key"| Gemini
    Gemini -->|"JSON: hotels and itinerary"| Function
    Function -->|"the plan"| Form
    Form -->|"setDoc: selection and plan under a new UUID"| Firestore
    Form -->|"navigate to /view-trip/:id"| Trip
    Firestore -->|"getDoc by the id in the URL"| Trip
    Trip -->|"one search per card"| Wikipedia
    Trip -->|"a pinned map when no photo matches"| Map
```

### Stack

| Layer             | What is used                                                                      | Where                                                                                                                                          |
| ----------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Build             | Vite 7, TypeScript 5.8                                                            | [`vite.config.ts`](vite.config.ts)                                                                                                             |
| UI                | React 19, Tailwind CSS 4, shadcn/ui components on Radix primitives, sonner toasts | [`src/components`](src/components)                                                                                                             |
| Routing           | React Router 7 with `createBrowserRouter`                                         | [`src/routes.tsx`](src/routes.tsx)                                                                                                             |
| Generation        | Gemini through `@google/genai`, in a Vercel serverless function                   | [`api/generate-trip.ts`](api/generate-trip.ts)                                                                                                 |
| Destination field | `react-select` over the Open-Meteo geocoding API                                  | [`src/create-trip/DestinationSearch.tsx`](src/create-trip/DestinationSearch.tsx), [`src/service/destinations.ts`](src/service/destinations.ts) |
| Photos and maps   | Wikipedia API, OpenStreetMap tiles                                                | [`src/service/placePhoto.ts`](src/service/placePhoto.ts), [`src/view-trip/components/PlaceImage.tsx`](src/view-trip/components/PlaceImage.tsx) |
| Storage           | Firebase Firestore web SDK 12                                                     | [`src/service/firebaseConfig.ts`](src/service/firebaseConfig.ts)                                                                               |
| Tests             | Vitest 5, Testing Library, jsdom                                                  | [`tests`](tests), [`vitest.config.ts`](vitest.config.ts)                                                                                       |
| Lint and CI       | ESLint 9 with typescript-eslint, GitHub Actions                                   | [`eslint.config.js`](eslint.config.js), [`.github/workflows/ci.yml`](.github/workflows/ci.yml)                                                 |

### Project structure

```text
.
├── .github/workflows/ci.yml    lint, test and build on push and pull request
├── api/generate-trip.ts        serverless function: validation, Gemini prompt and response schema
├── src
│   ├── main.tsx                mounts the router and the toast container
│   ├── routes.tsx              /, /create-trip and /view-trip/:id
│   ├── create-trip/            the form, the generate action and the Firestore write
│   ├── view-trip/              the trip page and its section components
│   ├── service/
│   │   ├── AIModal.ts          posts the form answers to /api/generate-trip
│   │   ├── destinations.ts     Open-Meteo city and region search
│   │   ├── placePhoto.ts       Wikipedia photo lookup with the distance check
│   │   └── firebaseConfig.ts   Firebase app and Firestore handle
│   ├── hooks/usePhotoURL.ts    place name in, photo URL out
│   ├── constants/options.ts    budget and traveller options
│   └── components/             layout, header and shadcn/ui primitives
├── tests/                      Vitest suites, laid out like src
├── vitest.config.ts
└── .env.example
```

## Key decisions and trade-offs

**1. The Gemini key never reaches the browser.**
Gemini is the one service that needs a secret, so it is the one call behind [`api/generate-trip.ts`](api/generate-trip.ts). The browser side, [`AIModal.ts`](src/service/AIModal.ts), only posts the four answers. The key is a plain `GEMINI_API_KEY` on Vercel, never a `VITE_` variable, so it stays out of the bundle. The function accepts only what the form sends (a destination of up to 120 characters, 1 to 10 days, a budget and a group size), which keeps the free quota for trips. During `npm run dev` a small plugin in [`vite.config.ts`](vite.config.ts) serves the same handler.
The cost: there is no per-visitor rate limit, so a busy day can use up the daily free quota and generation fails until it resets.

**2. Gemini answers in a fixed JSON shape.**
The call to `gemini-3.1-flash-lite` sets `responseMimeType: "application/json"` and a `responseSchema` (a `hotels` array, and an `itinerary` array of days that each hold a `places` array), then runs `JSON.parse` on the text and returns it.
The cost: the shape is written again by hand as TypeScript types in [`src/view-trip/index.tsx`](src/view-trip/index.tsx), and the two can drift. No schema field is required, nothing validates the response before it is stored, and the trip page reads it back with a type assertion.

**3. Photos come from Wikipedia and must match the coordinates.**
The schema asks Gemini for `hotelImageUrl` and `placeImageUrl`, and the UI never renders them, because models invent image URLs. Instead, [`usePhotoURL`](src/hooks/usePhotoURL.ts) asks [`getPlacePhoto`](src/service/placePhoto.ts) to search Wikipedia for the destination, hotel or place name and take the lead image of the best of the top three articles. Landmarks almost always have an article with a photo. Small hotels rarely do, and the closest name match is often a different hotel in another city. So for hotels and places a match only counts within 2 km of the coordinates Gemini gave. Otherwise [`PlaceImage`](src/view-trip/components/PlaceImage.tsx) draws the OpenStreetMap tiles around them with a red pin, placed by [`mapTiles.ts`](src/lib/mapTiles.ts).
The cost: each card makes one uncached Wikipedia request every time a trip page opens, and the check is only as good as Gemini's coordinates.

**4. A trip is one Firestore document, and its URL is the only handle to it.**
[`CreateTrip`](src/create-trip/index.tsx) generates a UUID in the browser and writes `{ id, userSelection, tripData, userEmail }` under it in `AITrips`. [`ViewTrip`](src/view-trip/index.tsx) reads it back by the `id` in the URL.
The cost: with no sign-in there is no owner and no list of past trips, so a lost URL is a lost trip. Requests reach Firestore unauthenticated, so the project's security rules (in the Firebase console, outside this repo) must allow public reads and writes on `AITrips`. Google sign-in was added and later removed (see the commit history). `userEmail` is still written from a `localStorage` entry that nothing sets any more, so it is always empty.

**5. The disabled button is the form validation.**
[`CreateTrip`](src/create-trip/index.tsx) keeps all answers in one `useState` object and disables Generate Trip while any is empty. Generate refuses more than 10 days with a toast, and the function checks the same limits again.
The cost: `0` or a negative number of days still enables the button, and the function then answers with an error. `days` is typed as a number but stored as the string the input produces.

## Keys and cost

The deployment uses only free options:

| Service              | Used for                                   | Key                                | Cost                                                                                                                                       |
| -------------------- | ------------------------------------------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Gemini API           | Generating the trip                        | `GEMINI_API_KEY`, server-side only | Free tier. A key from a project with no billing account cannot be charged, and requests past the daily limit fail with a rate-limit error. |
| Open-Meteo geocoding | Destination search                         | None                               | Free for non-commercial use                                                                                                                |
| Wikipedia API        | Photos                                     | None                               | Free                                                                                                                                       |
| OpenStreetMap tiles  | Maps for hotels and places without a photo | None                               | Free for light use, with the credit shown on each map                                                                                      |
| Firestore            | Saving trips                               | `VITE_FIREBASE_API_KEY`            | Free on the Spark plan, which has no billing account                                                                                       |
| Vercel               | Hosting and the serverless function        | None                               | Free on the Hobby plan                                                                                                                     |

Two settings outside this repository keep it free: the Gemini key's Google Cloud project has no billing account, and the Firebase project stays on the Spark plan.

The Firebase key is the only one in the bundle. Firebase documents its web API key as safe to ship in client code, and Firestore security rules guard the data (see decision 4). On Gemini's free tier Google may use prompts and responses to improve its products, and the prompt holds only the four answers.

## Run it locally

### Prerequisites

- Node.js 22.13 or later, with npm. CI uses Node 22, and the commands below were also run on Node 26.
- A Gemini API key and a Firebase project with Firestore.

### Keys

| Variable                | Where to get it                                                                            | Notes                                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `GEMINI_API_KEY`        | [Google AI Studio](https://aistudio.google.com/app/apikey)                                 | Create it in a project without billing to stay on the free tier. Read only by the serverless function. |
| `VITE_FIREBASE_API_KEY` | [Firebase console](https://console.firebase.google.com/), Project settings, web app config | Needs a Firestore database                                                                             |

### Commands

```bash
git clone https://github.com/BogdanStanescu/AI-Travel-Planner.git
cd AI-Travel-Planner
npm ci
cp .env.example .env    # then fill in the two values
npm run dev             # Vite prints the URL, http://localhost:5173 by default; it also serves /api/generate-trip
```

Other scripts:

```bash
npm run lint       # ESLint
npm test           # Vitest, single run
npm run build      # type-check (tests included), then a production build into dist/
npm run preview    # serve the production build
```

`npm ci`, `npm run lint`, `npm test` and `npm run build` need no keys. Running the app does. Without `GEMINI_API_KEY` the function answers "The trip planner is not configured" and the form shows "Error generating trip".

### Set up Firebase before a trip will save

Only the API key comes from `.env`. The other identifiers (`projectId`, `authDomain`, `storageBucket`, `messagingSenderId`, `appId`) are hardcoded in [`firebaseConfig.ts`](src/service/firebaseConfig.ts) and point at the author's project. Replace them with your own project's config, and set Firestore rules that allow reads and writes on `AITrips`.

### Deploy to Vercel

Import the repository in Vercel and keep the detected Vite settings. Add `GEMINI_API_KEY` and `VITE_FIREBASE_API_KEY` as environment variables. Vercel builds the static app and deploys [`api/generate-trip.ts`](api/generate-trip.ts) as a function on the same domain.

## Tests and CI

```bash
npm test
```

75 tests in 10 files, run by Vitest with Testing Library. They live in [`tests/`](tests) and follow the layout of `src` and `api`. No test touches the network or needs a key: the Gemini SDK, `fetch`, the Firestore functions and the destination field are mocked.

| Suite                                                                                          | What it checks                                                                                                                                                                                                                                                       |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`tests/api/generate-trip.test.ts`](tests/api/generate-trip.test.ts)                           | The exact prompt, model, JSON MIME type and schema field order sent to Gemini. The parsed result. Request validation (destination length, 1 to 10 whole days, budget, travellers). The 200, 400, 500 and 502 answers, with the key read from the server environment. |
| [`tests/service/AIModal.test.ts`](tests/service/AIModal.test.ts)                               | Only the four answers are posted, the plan comes back, a failed response throws                                                                                                                                                                                      |
| [`tests/service/destinations.test.ts`](tests/service/destinations.test.ts)                     | The Open-Meteo request, "City, Country" labels with the region added to tell duplicates apart, empty and failed searches                                                                                                                                             |
| [`tests/service/placePhoto.test.ts`](tests/service/placePhoto.test.ts)                         | The Wikipedia query, the best ranked article with an image, the 2 km check, empty and failed searches, the distance formula                                                                                                                                          |
| [`tests/hooks/usePhotoURL.test.ts`](tests/hooks/usePhotoURL.test.ts)                           | No lookup without a name. Coordinates passed through. Undefined while searching, null when nothing is found or the lookup fails. A new lookup when the name changes.                                                                                                 |
| [`tests/view-trip/PlaceImage.test.tsx`](tests/view-trip/PlaceImage.test.tsx)                   | Photo, placeholder while searching, map tiles when nothing matched, and the tile maths that centres the pin                                                                                                                                                          |
| [`tests/lib/toParagraphs.test.ts`](tests/lib/toParagraphs.test.ts)                             | Place details split into trimmed paragraphs on blank lines, older one-line descriptions kept whole                                                                                                                                                                   |
| [`tests/create-trip/DestinationSearch.test.tsx`](tests/create-trip/DestinationSearch.test.tsx) | Searching as you type, handing back the chosen place, the empty-result message                                                                                                                                                                                       |
| [`tests/create-trip/CreateTrip.test.tsx`](tests/create-trip/CreateTrip.test.tsx)               | All budget and traveller options. The button disabled until all four answers are in. The 10-day limit. The selection sent to generation. The loading state. The Firestore document shape, the redirect to the same ID and the error toast.                           |
| [`tests/view-trip/ViewTrip.test.tsx`](tests/view-trip/ViewTrip.test.tsx)                       | The read by URL ID. The header. Hotel cards with Maps links. The itinerary by day with Navigate links. One photo lookup per card with its coordinates, placeholder then photo. The missing-trip toast.                                                               |

Not covered: the real Gemini, Wikipedia, Open-Meteo and Firestore services (there are no integration or end-to-end tests) and the shadcn/ui primitives.

**CI.** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push to `main` and every pull request. It sets up Node 22 with the npm cache, then runs `npm ci`, `npm run lint`, `npm test` and `npm run build`. It uses no secrets.

## What's next

Known limitations, most important first:

- **Rate limit per visitor** ([decision 1](#key-decisions-and-trade-offs)). One visitor can use up the free daily Gemini quota for everyone. A limit per IP address in the function would spread it fairly.
- **Validate model output** ([decision 2](#key-decisions-and-trade-offs)). A response missing `hotels` or `itinerary` is saved as is and breaks the trip page. Mark schema fields as required and validate the response before the save.
- **Configurable Firebase project.** Read the whole Firebase config from environment variables, so a clone can use its own project without editing source.
- **Cache photo lookups** ([decision 3](#key-decisions-and-trade-offs)). Store the photo URLs with the trip so a reopened trip skips the Wikipedia requests.
- **Accounts** ([decision 4](#key-decisions-and-trade-offs)). Sign-in would give each trip an owner and a list to find it in.
- **Form validation** ([decision 5](#key-decisions-and-trade-offs)). Reject `0` and negative days in the form too.
- **Trip page states.** There is no loading indicator, and a missing trip shows a toast and empty sections.
- **Unused code.** [`src/components/custom/Hero.tsx`](src/components/custom/Hero.tsx) is a landing section that no route renders, [`src/view-trip/[tripId]/index.tsx`](src/view-trip/%5BtripId%5D/index.tsx) is a stub, and [`src/components/ui/sonner.tsx`](src/components/ui/sonner.tsx) is not imported.
- **Bundle size.** The production build is a single JavaScript file of about 840 kB (about 250 kB gzipped) with no code splitting.
