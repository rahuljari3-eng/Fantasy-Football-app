# Projection model log

A running record of how the custom weekly projection
(`src/lib/projectionModel.ts`, `src/lib/consensus.ts`) is being tuned, written
by the weekly projection-review routine and by hand. Newest entry first. Each
entry starts with `## YYYY-MM-DD`; the SessionStart hook
(`scripts/projectionReviewHook.sh`) shows unseen entries when a Claude Code
session opens.

Each entry says: how Custom did vs ESPN, what was tried, the walk-forward
evidence, what (if anything) changed in the shipped calculation, and ideas
queued for next time. Experiments that failed are recorded too, so they aren't
re-run blindly.

## 2026-12-01 — No change: weeks 11–12 final; Questionable discount keeps winning but is still too small for the overall bar

**Standing (through week 12):** Custom MAE 5.49 vs ESPN 5.62 over 2,229
player-games, closer 1,211–922, ahead or tied every week (tie in week 4). By
position: QB 6.02 vs 6.08, RB 5.52 vs 5.68, WR 5.43 vs 5.59, TE 5.14 vs 5.21.
Week 11: 4.93 vs 5.01, closer 93–71, won all four positions. Latest finished
week (12): 5.42 vs 5.65, closer 127–85; won QB (5.86 vs 6.30), RB (6.34 vs
6.55) and WR (5.05 vs 5.33), lost TE narrowly (4.61 vs 4.57). Week 13 is in
progress (no actuals yet). `projectionModel.json`: not adopted (refit 6.962 vs
defaults 6.960 walk-forward RMSE, 2,079 games, weeks 2–12); the defaults are
still in use.

**Experiments (walk-forward, weeks 2–12, 2,079 games; each week fit only on
earlier weeks; shipped = defaults, 6.960 / 5.438).** Re-ran the two pending
candidates now that there are ~390 more graded games, plus the queued
per-position re-check.

| Idea | RMSE | MAE | QB / RB / WR / TE MAE | Weeks better |
|---|---|---|---|---|
| Shipped (defaults) | 6.960 | 5.438 | 5.951 / 5.442 / 5.393 / 5.074 | — |
| Hourly refit as it is (7 params) | 6.962 (+0.03%) | 5.451 | 5.963 / 5.467 / 5.402 / 5.080 | 5 of 11 |
| Questionable discount, shrunk (10-game prior toward 1) | 6.942 (−0.25%) | 5.426 | 5.984 / 5.411 / 5.385 / 5.043 | 7 of 8 with Q games |
| Same, 20-game prior | 6.945 (−0.21%) | 5.427 | 5.966 / 5.417 / 5.387 / 5.053 | 7 of 8 |
| QB + Vegas implied team total, unshrunk | 6.977 (+0.24%) | 5.440 | 5.971 / — / — / — | 7 of 11 |
| Same, light shrink | 6.962 (+0.03%) | 5.433 | 5.918 / — / — / — | 7 of 11 |
| Same, heavy shrink | 6.955 (−0.06%) | 5.431 | 5.909 / — / — / — | 10 of 11 |
| Per-position Sleeper share + prop weight, shrunk (100 / 300-game prior) | 6.954–6.957 (−0.04 to −0.08%) | 5.435 | QB 5.96–5.98 (worse), RB 5.41–5.42 | 7 of 11 |
| One Sleeper share + prop weight for all, shrunk (300 / 1000) | 6.952–6.954 (−0.09 to −0.11%) | 5.431–5.434 | all within 0.02 | 7 of 11 |
| Questionable discount + QB Vegas total together | 6.943 (−0.24%) | 5.420 | 5.948 / 5.411 / 5.385 / 5.043 | 8 of 11 |

(— = unchanged from shipped; those ideas only touch QBs.)

- **Questionable discount is the one real signal.** On the 34 Questionable
  players who played (weeks 2–12), the shipped projection ran 4.7 pts too high
  on average. The walk-forward discount cut their RMSE 7.84 → 6.82 and MAE
  6.17 → 5.43, and helped in 7 of the 8 weeks it applied. The fitted
  multiplier is now ~0.69 (raw 0.63; 0.71 with the 10-game prior). But it
  touches ~1.6% of games, so overall RMSE moves only 0.25%, half the 0.5% bar.
  It also nudges QB MAE up 0.03 (within the 0.1 limit).
- **The QB Vegas total got weaker with more data.** Unshrunk it now hurts
  (+0.24% RMSE); only the heavy-shrunk version helps, and barely (QB RMSE
  7.444 → 7.417, −0.4%, vs ~−0.5% on Nov 20). Week 12 also showed the
  current calculation already beating ESPN at QB by 0.43. Not a candidate any
  more, even under a per-group rule; re-check at season end.
- **Per-position / global Sleeper share + prop weight** remain within noise of
  the defaults (≤ 0.11%), as in October and November.

**Changed:** nothing in the calculation.

**Needs owner's decision:** still open since Nov 20: may a change that only
touches one group be judged on that group's own RMSE (the MAE, no-position-
worse-by-0.1 and majority-of-weeks checks unchanged)? With the current data
a yes would make exactly one change eligible: a shrunk Questionable discount
(multiply a Questionable player's ESPN/Sleeper blend by ~0.85–0.9 to start,
i.e. halfway to the fitted ~0.7, in `DEFAULT_PROJECTION_PARAMS.questionableScale`).
Its group RMSE gain (−13%) is far past any bar. Without a yes, the overall
0.5% bar can't be reached by a change this narrow, and this will keep coming
back as "no change".

**Next to try:** keep tracking the Questionable discount weekly (it's the one
candidate waiting on the decision above); re-check whether players whose
`gameStatus` turned Questionable after kickoff differ from those listed
before; with ~150 games at 20+ by week 14–15, re-check the high-projection
lean (rejected Nov 24 as noise).

## 2026-11-24 — No change: week 11 still not final; the 20+ lean and a simpler refit don't hold up

**Standing (through week 10):** week 11 has no results recorded yet (all 307 of
its records are still waiting for actuals as of Tuesday morning), so the
numbers match the last two entries. Custom MAE 5.56 vs ESPN 5.68 over 1,840
player-games, closer 990–767, ahead or tied every week (tie in week 4). By
position: QB 6.12 vs 6.14, RB 5.47 vs 5.62, WR 5.50 vs 5.65, TE 5.33 vs 5.41.
Latest finished week (10): 5.69 vs 5.74, closer 98–85; lost QB (5.97 vs 5.78)
and RB (6.19 vs 6.15), won WR (5.74 vs 5.87) and TE (4.60 vs 4.77).
`projectionModel.json`: not adopted (refit 6.998 vs defaults 6.991
walk-forward RMSE, 1,689 games, weeks 2–10); the defaults are still in use.

**Experiments (walk-forward, weeks 2–10, 1,689 games; each week fit only on
earlier weeks; shipped = defaults, 6.991 / 5.495).** Both pending candidates
(QB Vegas total, Questionable discount) were left alone: no new data since
Nov 21. Tried instead:

| Idea | RMSE | MAE | QB / RB / WR / TE MAE | Weeks better |
|---|---|---|---|---|
| Shipped (defaults) | 6.991 | 5.495 | 6.049 / 5.378 / 5.463 / 5.269 | — |
| Hourly refit as it is (7 params) | 6.998 (+0.10%) | 5.516 | 6.005 / 5.435 / 5.483 / 5.285 | 3 of 9 |
| Simpler refit: only Sleeper share + prop weight | 6.994 (+0.05%) | 5.486 | 6.035 / 5.358 / 5.455 / 5.277 | 5 of 9 |
| Same, pulled toward the defaults (light) | 6.986 (−0.08%) | 5.497 | 6.033 / 5.380 / 5.468 / 5.274 | 5 of 8 |
| Same, pulled toward the defaults (heavy) | 6.990 (−0.01%) | 5.502 | 6.036 / 5.392 / 5.472 / 5.272 | 3 of 5 |
| Bump projections of 20+ (fit, unshrunk) | 7.010 (+0.28%) | 5.510 | 6.061 / 5.423 / 5.465 / 5.269 | 4 of 9 |
| Bump projections of 20+ (shrunk) | 6.997 (+0.09%) | 5.501 | 6.064 / 5.389 / 5.463 / 5.269 | 5 of 9 |
| Bump projections of 15+ (shrunk) | 6.998 (+0.11%) | 5.505 | 6.083 / 5.402 / 5.457 / 5.273 | 4 of 9 |
| Stretch/shrink all projections around the average (shrunk) | 7.000–7.005 (+0.13–0.21%) | 5.512–5.518 | QB +0.03–0.05 worse | 2–3 of 9 |

- **The 20+ lean is noise.** On all the data, projections of 20+ (69 games)
  ran 2.6 pts low, but 15–20 ran 0.2 high and 5–15 were within 0.2. Fitting a
  bump on earlier weeks and applying it the next week makes things worse, not
  better. Rejected; check again only once there are ~150 games at 20+.
- **A simpler refit** (2 params instead of 7) chases less noise than the
  current hourly refit (MAE 5.486–5.502 vs 5.516) but still doesn't beat the
  defaults. Swapping fitters would change nothing in the app (the refit isn't
  adopted either way), so I left it alone.
- **Stretching projections** (higher ones higher, lower ones lower, or the
  reverse) loses in 6–7 of 9 weeks. Rejected.

**Changed:** nothing in the calculation.

**Needs owner's decision:** still open from Nov 20/21: should a change that
only touches one group (QBs, or Questionable players) be judged on that
group's own RMSE, with the other checks unchanged? A yes makes two changes
eligible: the QB Vegas implied total and a shrunk Questionable discount
(~0.9). The Nov 21 entry reached main, so the 403 push failures look fixed.

**Next to try:** once week 11 is final (~180 more games), re-run the QB Vegas
total and the Questionable discount; re-check per-position Sleeper share and
prop weight (shrunk) with 10 graded weeks.

## 2026-11-21 — No change: week 11 not final yet; Questionable discount close but short

**Standing (through week 10; week 11 still in progress, so same data as the
Nov 20 entry):** Custom MAE 5.56 vs ESPN 5.68 over 1,840 player-games, closer
990–767, ahead or tied every week (tie in week 4). By position: QB 6.12 vs
6.14, RB 5.47 vs 5.62, WR 5.50 vs 5.65, TE 5.34 vs 5.41. Most recent finished
week (10): 5.69 vs 5.74, closer 98–85; lost at QB (5.97 vs 5.78) and RB (6.19
vs 6.15), won WR and TE. `projectionModel.json`: not adopted (refit 6.998 vs
defaults 6.991 walk-forward RMSE, 1,689 games, weeks 2–10); defaults remain in
use.

**Where Custom is weak:** Questionable players who played (20 graded games,
Custom 6.67 MAE, and it ran 5.8 pts too high on average); and players where
Sleeper sits 2+ points above ESPN (108 games; Custom 5.50 vs ESPN 5.41 MAE).

**Experiments (walk-forward, weeks 2–10, 1,689 games; each week fit only on
earlier weeks; shipped = defaults, 6.991 / 5.495):**

| Idea | RMSE | MAE | QB / RB / WR / TE MAE | Weeks better |
|---|---|---|---|---|
| Shipped (defaults) | 6.991 | 5.495 | 6.049 / 5.378 / 5.463 / 5.269 | — |
| Questionable discount, fit on Q games, shrunk (10-game prior toward 1) | 6.974 (−0.24%) | 5.484 | 6.016 / 5.375 / 5.458 / 5.247 | 6 of 6 weeks with Q games (3 weeks had none) |
| Same, 20-game prior | 6.979 (−0.18%) | 5.486 | 6.019 / 5.375 / 5.460 / 5.254 | 6 of 6 |
| Separate Sleeper share when Sleeper > ESPN vs below (shrunk, 500-game prior) | 6.990 (−0.01%) | 5.497 | 6.067 / 5.381 / 5.458 / 5.268 | 5 of 9 |
| Same, unshrunk | 6.997 (+0.08%) | 5.497 | 6.105 / 5.372 / 5.450 / 5.272 | 4 of 9 |

The Questionable discount helps every week it applies and never hurts, but it
only touches ~1% of games, so it can't reach the 0.5% overall RMSE bar.
On all data the best discount is 0.7 or lower (Q RMSE 8.57 → 6.17), but that's
20 games. The asymmetric Sleeper share is noise — rejected.

**Changed:** nothing in the calculation.

**Needs owner's decision:** the Nov 20 question (judge a change that only
touches one group — QBs, or now Questionable players — on that group's own
RMSE, with the other checks unchanged) is still open. A yes would make two
changes eligible: the QB Vegas implied total and a shrunk Questionable
discount (~0.9). Separately, the Nov 20 entry says the routine's pushes were
getting 403s; if this entry isn't on main, that's still happening.

**Next to try:** re-run both pending candidates once week 11 is final; check
whether high projections (20+, 69 games, ran 2.6 pts low) are a real lean or
noise once there are more of them.

## 2026-11-20 — Recovered: Nov 3/10/17/20 routine runs couldn't push (by hand)

The cloud routine has run every Tuesday, but GitHub rejects its push with a 403
("Claude doesn't have GitHub access"), so its entries were lost. This is a
summary of what the Nov 17 and Nov 20 runs found, from their run logs.

**Standing (through week 10):** Custom MAE 5.56 vs ESPN 5.68 over 1,840
player-games, closer 990–767, ahead or tied every week (tie in week 4). By
position: RB 5.47 vs 5.62, WR 5.50 vs 5.65, TE 5.34 vs 5.41, QB 6.12 vs 6.14.
Week 10: 5.69 vs 5.74 (QB 5.97 vs 5.78 and RB lost). Hourly refit still not
adopted (6.998 vs 6.991 walk-forward RMSE).

**Experiments (walk-forward, weeks 2–10, 1,689 games; shipped 6.991 / 5.495):**

| Idea | RMSE | MAE | Weeks better |
|---|---|---|---|
| QB + Vegas implied team total (shrunk) | 6.986 | 5.489 | 8 of 9 |
| QB prop weight 0–0.5 | 6.984–6.985 | 5.492–5.493 | 6 of 9 |
| Per-position prop weight | 6.989–7.000 | 5.499–5.514 | 5–6 of 9 |
| Prop weight 0.5 for all (refit's pick) | 6.982 | 5.519 (worse) | 5 of 9 |

QB-only: the implied-total input cuts QB MAE 6.05 → 6.00 and QB RMSE ~0.5%;
the fit is about +0.3 pts per point of team total above ~22.8.

**Changed:** nothing in the calculation.

**Needs owner's decision:** QBs are ~16% of graded games, so a QB-only fix
can't clear the 0.5% all-positions bar. Allow single-position changes to be
judged on that position's own RMSE (other checks unchanged)? If yes, the QB
Vegas implied total is the first candidate.

**Next to try:** the above if approved; re-check the questionable discount
once more than ~20 graded Questionable games exist.

## 2026-11-02 — QB inputs: what the prop feed does and doesn't carry (by hand)

**Standing:** Custom still ahead through week 7 (MAE 5.59 vs 5.73, 1,269
games). Week 8 unofficial live grade (Sunday games, MNF pending): 5.81 vs
5.89; QB the only position behind (7.58 vs 7.52). Season QB edge is ~0
(−0.4%), won 3/8 weeks, and when Custom moves a QB ≥1.5 pts off ESPN it's
right only 14–16 — the prop swing isn't helping QBs.

**Checked (no calculation change):**
- QB rushing-yard lines (ESPN prop type 12) are posted for every starter and
  are already in the prop delta: e.g. week 8 Lamar's −1.69 was −0.20 passing,
  −1.48 rushing. So "add QB rushing props" is not a lever — it's already in.
- QB TD markets come through ESPN's prop feed without prices: passing TDs are
  a bare 1.5 line for nearly everyone; anytime/2+/3+ scorer are empty. No
  usable per-QB TD signal without a priced odds source.

**Next to try:** the Vegas implied team total as a QB input (already in
`vegasHistory.json` for backtesting) to cover the TD gap the yardage props
miss; and per-position prop weight with QB → 0, which the full-data fit
already leans toward.

## 2026-10-25 — Baseline review (weeks 1–6, week 7 partial)

**Standing:** Custom beats ESPN all season: MAE 5.64 vs 5.78 over 1,082
player-games (closer 577–454). Every week ahead or tied (week 4). Edge comes
from RB/WR (−0.18 each); TE small (−0.09); QB flat (6.06 vs 6.05). Week 7
unofficial live grade: 5.35 vs 5.54, QB −0.27 for once.

**Shipped calculation:** the hand-set defaults (`DEFAULT_PROJECTION_PARAMS`):
50/50 ESPN/Sleeper, full prop swing capped at 30%, no position scale, no
questionable discount, role/rz off. The hourly `fit:projections` refit has
never been adopted (`adopted: false` every week since Oct 2) — it loses to the
defaults walk-forward, and its params swing week to week (propWeight
1 → 0.75 → 0 → 0.5), i.e. fitting noise.

**Experiments (walk-forward, weeks 2–6, 931 games, RMSE / MAE):**

| Approach | RMSE | MAE |
|---|---|---|
| Defaults (shipped) | 7.017 | 5.548 |
| Current 7-param fitter | 7.045 | 5.577 |
| 2-param (sleeperShare, propWeight) | 7.027 | 5.524 |
| 2-param, shrunk to defaults | 7.021 | 5.536 |
| Per-position 2-param | 7.037 | 5.538 |
| Per-position 2-param, shrunk | 7.015 | 5.528 |
| ESPN alone | 7.048 | 5.673 |
| Sleeper alone | 7.051 | 5.589 |

Nothing clears the 0.5% RMSE adoption bar; per-position shrunk is within noise
of the defaults. Full-data per-position fits lean RB toward Sleeper + more
props (s=1, w=1.25) and QB away from props (w=0) — worth re-checking as data
grows, not shipping yet.

**Changed:** nothing in the calculation. Added this log, the weekly review
routine, and the SessionStart review hook.

**Next to try:** re-run per-position shrunk with week 7+; QB-specific inputs
(rushing props, Vegas implied team total); whether the 7-param fitter should be
replaced by the shrunk 2-param fit so the hourly refit stops chasing noise.
