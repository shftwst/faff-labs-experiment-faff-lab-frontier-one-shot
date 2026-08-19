# faff-lab

faff-lab compares raw one-shot builds with faff L4 builds against the same versioned task brief. Visitors can search and filter runs, inspect criterion-level results, reveal faff configs, and open paired runs side by side.

All bundled runs, briefs, and evaluation results are marked illustrative. They demonstrate the gallery without making performance claims.

## Local development

Requirements: Node.js 22 and npm.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. The full check is:

```sh
npm run check
```

That command typechecks the application, runs the content and interaction tests, and creates the production build.

## Add gallery content

Add JSON files under `data/`; application code does not need to change. See [data/README.md](data/README.md) for the schema rules and pairing invariants.

## Deployment

A push to `main` runs the full check and deploys `dist/` to GitHub Pages. Pull requests and non-main branches run the same verification without deploying.

## Repositories

- faff: https://github.com/shftwst/faff
- faff-lab: https://github.com/shftwst/faff-labs-experiment-faff-lab-frontier-one-shot
