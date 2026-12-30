# Day-of-week × hour activity grid with soft structural flags

> **Trust:** `educational-reference`  
> **Catalog:** `wax-ecosystem-blueprint-catalog` (private index; not this public course)

**One-sentence goal:** Teach a pure 7×24 count grid from timestamps in a chosen timezone, plus soft flags for coverage and night share — without claiming a ban signal.

**Real code:** `npm test`. **Does not** ban from the grid alone.

`92` occupied cells are not flat coverage. `93` are. A night share of `0.45` is not night-heavy, and `0.08` is not quiet. `29` midnight actions stay `neutral`. [NINETY-TWO.md](NINETY-TWO.md).

The course is [EDUCATION.md](EDUCATION.md) (beginner, intermediate, masterclass).

## What is true (executed)

| Rule | Result |
| --- | --- |
| bot demo (90, UTC) | 90 actions, `67/168` cells occupied, flag `neutral` |
| human demo (90, UTC) | 90 actions, `75/168` cells occupied, flag `neutral` |
| `compareHeatmaps(human, bot)` | occupiedDelta `8/168`, aMoreCoverage true |
| flat-coverage flag | occupied > 0.55 and evenness > 0.75 and total ≥ 40. Neither demo meets it. |
| night hours | 00–05 via `nightShareOf` in the selected timezone |
| small-sample | total < 20 |
| `92` occupied cells | not `flat-coverage`. `93` is. |
| night share `0.45` | not `night-heavy`. `19/40` is. `29` midnight actions stay `neutral`. |

## What is in the repo

| Piece | Role |
| --- | --- |
| `examples/engines.ts` | grid, summary, flags, demos, **nightShareOf**, **compareHeatmaps** |
| `examples/engines.test.ts` | coverage + compare |
| `examples/HeatmapGrid.tsx` | visual grid |
| `examples/live/` | optional Hyperion helper |
| Docs | EDUCATION · POLICY · ARCHITECTURE · VERIFICATION-LOG |

## Run

```bash
npm install
npm test
npm run dev
```

## Best practice and the opposite

**Do** pass an explicit timezone.  
**Do** treat every flag as weak evidence.  
**Do** combine with interval stats and other signals.

**Do not** ban from the grid alone.  
**Do not** treat quiet nights as proof of a human.  
**Do not** ignore the small-sample warning.

## Related

- `wax-organic-activity-fingerprinter` (`compareFingerprints`)
- `wax-behavioral-anomaly-detector` (`compareAnomalies`)

MIT — Pixel Journey
