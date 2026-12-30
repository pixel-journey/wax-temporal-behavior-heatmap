# 92 occupied cells are not flat coverage. 93 are.

The grid has `168` cells. Flat coverage needs an occupied share above `0.55`, which is `92.4` cells. `92` is `92/168`. `93` is the first integer past that line. Each occupied cell holds `1` action, so evenness is `1`.

| Night actions | Day actions | Flag |
| --- | --- | --- |
| `29` | `0` | `neutral` |
| `30` | `0` | `night-heavy` |
| `18` | `22` | not `night-heavy` (`0.45`) |
| `19` | `21` | `night-heavy` |
| `4` | `46` | not `quiet-nights` (`0.08`) |
| `3` | `47` | `quiet-nights` |

Night hours are `00` through `05`. A share of exactly `0.45` is not night-heavy, and a share of exactly `0.08` is not quiet. Both checks are strict. Night flags also wait until `30` actions, so `29` actions all at midnight stay `neutral`.

This file does not ban anyone.
