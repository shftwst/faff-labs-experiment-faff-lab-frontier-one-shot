# Gallery data

Gallery content lives in JSON. Adding a run does not require an application-code change.

## Add a run

1. Add one JSON file to `data/runs/`.
2. Reference an existing category ID and immutable brief version from `data/categories/`.
3. Include one result for every acceptance criterion in that brief version.
4. Set `mode` to `faff` or `one-shot`. A faff run requires `faff.version` and `faff.config`; a one-shot must omit both.
5. Use a shared `pairId` on exactly two compatible runs to create a paired comparison. The pair must contain one faff run and one one-shot built against the same category and brief version.
6. Run `npm test` before committing.

Seed data uses `"provenance": "illustrative"`. The interface labels these records so they cannot be mistaken for measured runs. Use `"provenance": "recorded"` for a real brief or run backed by the linked repository and evaluation record.

## Add a brief version or category

Briefs live in category files under `data/categories/`. Add a new entry to `briefVersions` instead of editing the text or criteria of a version already referenced by a run. A new category is one new category JSON file and its run files.

The content schema and cross-file checks are in `src/content/schema.ts`. CI rejects missing references, incomplete evaluations, invalid mode metadata, and incompatible pairs.
