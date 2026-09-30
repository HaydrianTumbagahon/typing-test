# JustMyType

JustMyType is a browser-based typing practice app for short, repeatable sessions. Choose a word count, timed round, or quote; type against the live passage; then review your speed, accuracy, consistency, and mistakes.

I created JustMyType as a hobby project. AI tools helped me explore implementation ideas, debug issues, and iterate on the interface. The project has been a hands-on way to learn and experiment with React, responsive UI, and typing metrics.

## Features

- Words, time, and quote test modes, with selectable Easy, Medium, and Hard word tests.
- Live WPM and accuracy feedback, plus a consistency score and a post-test mistake review.
- Session history and personal performance summaries stored locally in the browser.
- Theme, font, caret, and virtual keyboard layout settings.
- A touch-friendly virtual keyboard and a compact landscape layout for smaller screens.

## Getting Started

Requirements: Node.js and npm.

```sh
npm install
npm run dev
```

Vite prints the local development URL after the server starts.

## Tests And Build

Run the automated test suite and production build with:

```sh
npm test
npm run build
```

The tests use Node's built-in test runner. They cover score calculations and edge cases, as well as word-test lengths, difficulty content, variation, and fallback behavior. The production build is written to `dist/`.

Other useful commands:

```sh
npm run lint
npm run preview
```

`npm run lint` runs Oxlint. `npm run preview` serves the production build locally.

## Scoring

WPM uses correctly completed words only. A word contributes its characters only when it was typed correctly; its following space counts only when that space was entered correctly. The standard five-character word convention is used:

```text
WPM = round((correct word characters + correct spaces) / 5 / elapsed minutes)
```

Raw WPM uses all typed characters and spaces, including incorrect keypresses:

```text
Raw WPM = round((all typed characters + all typed spaces) / 5 / elapsed minutes)
```

Accuracy is based on keypresses, so a typo that is later corrected still counts as an incorrect keypress:

```text
Accuracy = round(correct keypresses / (correct keypresses + incorrect keypresses) * 100)
```

An idle test with no keypresses reports 100% accuracy. A zero-duration test reports 0 WPM rather than an invalid number.

Consistency measures how much raw WPM varies between samples. The app calculates the coefficient of variation, $CV = \sigma / \mu$, then maps it to a bounded score:

```text
Consistency = round2(100 * (1 - tanh(CV + CV^3/3 + CV^5/5)))
```

Here, $\mu$ is the mean sampled raw WPM and $\sigma$ is its population standard deviation. More stable speeds produce higher scores. Fewer than two valid samples or a zero mean returns 0.

## Tools And Libraries

- React 19 for the interactive interface.
- Vite 8 for development and production builds.
- Tailwind CSS 4 alongside project-specific CSS for the visual theme and responsive layouts.
- Node.js built-in test runner for scoring and word-generator tests.
- Oxlint for linting.

## Project Layout

- `src/App.jsx` coordinates test modes, input, metrics, settings, and session history.
- `src/components/` contains the typing panel, virtual keyboard, settings, results, and history views.
- `src/scoring.js` contains the WPM, accuracy, and consistency calculations.
- `src/data/wordTests.js` generates word passages by difficulty.
- `src/*.test.js` and `src/data/*.test.js` contain automated tests.
- `src/index.css` contains the global theme and responsive styling.

Test history and settings stay in browser storage; the app does not require an account or a project backend.