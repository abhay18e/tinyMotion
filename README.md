# tinyMotion

AI-powered SVG scene generator using a multi-agent pipeline.

## Pipeline

```
User Prompt → Imagine → Plan → Artist (×N parallel) → Layout → Compose → final.svg
```

1. **Imagine** — Takes user prompt, returns scene description
2. **Plan** — Parses scene into objects with bbox, z-index, canvas size
3. **Artist** — Each object drawn in parallel as SVG `<g>` group
4. **Layout** — Positions objects on canvas (A/B tested against Plan positions)
5. **Composes** — Merges all groups into single `<svg>`

## Run

```bash
pnpm dev
```

## Output

```
output/
├── finalA.svg      # Plan agent positions
├── finalB.svg      # Layout agent positions
└── <object>.svg    # Individual artist outputs
```
