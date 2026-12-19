# Current Lab

An independent, interactive procedural 3D fish and motion playground by Sathwik Studio.

Explore three swimming patterns, adjust speed, select light environments and fish palettes, and switch camera angles. Fish geometry, fins and scale patterns are generated from mathematical surfaces; no photographs, external models, fonts, or AI service are loaded at runtime.

## Run locally

Requires Node.js 22+ and a WebGL 2 compatible browser.

```sh
npm ci
npm test
npm run dev
```

Open http://127.0.0.1:4173. Run `npm run build` for a static output in `dist/` and `npm run preview` to serve that output. No API key, backend, account, subscription or paid services are required. The only runtime dependency is Three.js; its MIT license is preserved in the build.

## Accessibility and privacy

Native form controls support keyboard operation. The simulation can be paused; prefers-reduced-motion starts it paused, and hidden tabs stop animation. A text fallback appears if WebGL is unavailable. No contact forms, analytics, cookies, storage, or remote runtime requests are used.

## Development and provenance

This new project replaces a private aquatic-motion study developed with AI assistance. The code, layout, procedural geometry, and visuals were independently rebuilt for this release, rather than copying the reference site's design or carrying over unverified media. Sathwik Studio directs the project; coding was AI-assisted.

## License

MIT for this project's original source and documentation. Three.js is MIT-licensed by its own authors; the dependency's license is included in the static build. See [LICENSE](LICENSE).
