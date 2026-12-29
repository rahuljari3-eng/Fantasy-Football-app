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

## 2026-12-29 — No change: week 16 not final yet; role and red-zone inputs hurt, a tighter prop cap is too small

**Standing (through week 15; week 16's 379 records have no results yet as of
Tuesday morning, so these numbers match the Dec 22 entry):** Custom MAE 5.47
vs ESPN 5.59 over 2,807 player-games, closer 1,499–1,187. By position: QB 6.24
vs 6.31, RB 5.35 vs 5.48, WR 5.47 vs 5.61, TE 4.97 vs 5.04. **Week 15 (latest
finished):** 5.43 vs 5.54, closer 100–90, won all four positions (QB 6.80 vs
7.00, RB 4.63 vs 4.72, WR 5.79 vs 5.90, TE 4.51 vs 4.61). Week 13 is still
the only losing week.
`projectionModel.json`: unchanged since the Dec 22 refit (weeks 2–15, 2,657
games), not adopted: refit 6.944 vs defaults 6.951 walk-forward RMSE (0.1%
ahead, needs 0.5%), refit MAE 5.430 vs 5.423. The defaults are still in use.

**What I checked:** with no new games, re-running last week's ideas would
give the same answers, so I tested three single knobs the log had never
tested on their own. Two are inputs already in the formula but switched off:
the role signal (opportunity vs projected) and red-zone looks. The third is
the prop cap: the props can move a projection by at most 30% of it today.

**Experiments (walk-forward, weeks 2–15, 2,657 games; each week uses only
what earlier weeks showed; one knob fit, the value pulled toward today's by
an N-game prior; shipped = defaults):**

| Idea | RMSE | MAE | QB / RB / WR / TE MAE | Weeks better |
|---|---|---|---|---|
| Shipped (defaults) | 6.951 | 5.423 | 6.200 / 5.269 / 5.443 / 4.910 | — |
| Role weight, unshrunk | 6.953 (+0.02%) | 5.424 | 6.208 / 5.271 / 5.442 / 4.908 | 0 of 14 |
| Role weight, 500 / 2,000-game prior | 6.952 (+0.01–0.02%) | 5.424 | within 0.006 | 0 of 14 |
| Red-zone weight, unshrunk | 6.955 (+0.05%) | 5.425 | 6.212 / 5.264 / 5.447 / 4.905 | 0 of 14 |
| Red-zone weight, 500 / 2,000-game prior | 6.951 (0.00%) | 5.423 | within 0.004 | 1–2 of 14 |
| Prop cap, unshrunk (picks 10%) | 6.942 (−0.14%) | 5.428 | 6.198 / 5.279 / 5.447 / 4.915 | 10 of 14 |
| Prop cap, 500-game prior (~13%) | 6.946 (−0.08%) | 5.424 | 6.198 / 5.271 / 5.443 / 4.912 | 9 of 14 |
| Prop cap, 2,000-game prior (~19%) | 6.950 (−0.02%) | 5.424 | within 0.001 | 7 of 14 |

- **The role and red-zone inputs should stay off.** Even with hindsight
  (fit on all the data at once), any non-zero weight makes RMSE worse (role
  0.1 → +0.06%, red-zone 0.25 → +0.02%). Walk-forward, the fit picks 0 from
  week 3 on, and the only weeks it moves (week 2, almost no data) it hurts.
  Rejected. The projections already seem to price in role.
- **A tighter prop cap helps consistently but only a little.** Capping the
  prop swing at 10% instead of 30% wins 10 of 14 weeks, but RMSE moves 0.14%
  (bar 0.5%) and MAE gets slightly worse (5.428 vs 5.423). Same story as the
  lower prop weight and the 2-param refit: the props help less than the full
  swing assumes, but not by enough to show past the noise. Not shipped.

**Changed:** nothing in the calculation.

**Needs owner's decision:**
- **The `status ?? gameStatus` fix (open since Dec 8) still has no answer.**
  The hourly refit has the same 0.1% lead as last week (needs 0.5%), so it
  won't be adopted automatically soon. If it ever is, every player listed
  Questionable before kickoff would be cut 20% because of in-game injuries.
  The fix is one line in `projectionGames` (`src/lib/projectionModel.ts`). It
  changes nothing the app shows today. Say yes and the next run ships it.
- Probably-missed injury exits in grading (Dec 8 FYI) still stand.

**Next to try:** once weeks 16 (and 17) are final, the normal weekly
re-check. Then, with the season's full data: one combined "props are worth
less" test (prop weight, prop cap, Sleeper share, shrunk, as one fit instead
of three separate ones), a re-check of the per-position Sleeper share and
prop weight, and a decision on whether the shrunk 2-param refit should
replace the 7-param hourly fitter for next season. Role and red-zone weights
are done; don't re-run them without a new way of measuring role.

## 2026-12-22 — No change: weeks 14–15 final and both won, so week 13 was a one-off; 20+ bump and a simpler refit still fall short

**Standing (through week 15; week 16's 360 records have no results yet as of
Tuesday morning):** Custom MAE 5.47 vs ESPN 5.59 over 2,807 player-games,
closer 1,499–1,187. By position: QB 6.24 vs 6.31, RB 5.35 vs 5.48, WR 5.47 vs
5.61, TE 4.97 vs 5.04. **Week 14:** 5.28 vs 5.43, closer 108–83, won all four
positions (QB 7.58 vs 7.80). **Week 15 (latest finished):** 5.43 vs 5.54,
closer 100–90, won all four positions (QB 6.80 vs 7.00, RB 4.63 vs 4.72, WR
5.79 vs 5.90, TE 4.51 vs 4.61). Week 13 (5.41 vs 5.36) is still the only week
Custom lost, so it looks like a one-off rather than a trend. QB's season edge
grew back from 0.04 to 0.06.
`projectionModel.json`: refit Dec 22 on weeks 2–15 (2,657 games), not
adopted: refit 6.944 vs defaults 6.951 walk-forward RMSE (0.1% ahead, needs
0.5%); refit MAE 5.430 is worse than the defaults' 5.423. The defaults are
still in use.

**Where Custom is weak:** projections of 20+ (108 games, up from 69 on
Nov 24): they run 1.9 pts low on average and Custom ties ESPN there (MAE 8.10
vs 8.09). RBs at 20+ run lowest (−2.7, 43 games). Everything else beats ESPN.

**Experiments (walk-forward, weeks 2–15, 2,657 games; each week uses only
what earlier weeks showed; shipped = defaults):**

| Idea | RMSE | MAE | QB / RB / WR / TE MAE | Weeks better |
|---|---|---|---|---|
| Shipped (defaults) | 6.951 | 5.423 | 6.200 / 5.269 / 5.443 / 4.910 | — |
| Bump projections of 20+ by earlier weeks' average miss, unshrunk | 6.954 (+0.04%) | 5.421 | 6.209 / 5.258 / 5.440 / 4.910 | 6 of 14 |
| Same, 50-game prior | 6.948 (−0.04%) | 5.420 | 6.204 / 5.258 / 5.441 / 4.910 | 7 of 14 |
| Same, 100-game prior | 6.948 (−0.04%) | 5.421 | 6.202 / 5.260 / 5.441 / 4.910 | 7 of 14 |
| Same, 200-game prior | 6.949 (−0.03%) | 5.421 | 6.200 / 5.262 / 5.442 / 4.910 | 7 of 14 |
| Bump growing with projection above 15 (shrunk) | 6.957–6.958 (+0.09–0.10%) | 5.429–5.431 | QB +0.02–0.03 worse | 6–7 of 14 |
| Simpler refit: only Sleeper share + prop weight, unshrunk | 6.942 (−0.13%) | 5.421 | 6.199 / 5.263 / 5.434 / 4.926 | 8 of 14 |
| Same, pulled toward defaults (1,000-game prior) | 6.943 (−0.12%) | 5.422 | 6.199 / 5.266 / 5.439 / 4.917 | 10 of 14 |
| Same, 3,000-game prior | 6.944 (−0.10%) | 5.420 | 6.196 / 5.264 / 5.439 / 4.907 | 10 of 14 |
| Hourly refit as it is (7 params) | 6.944 (−0.11%) | 5.430 | 6.191 / 5.284 / 5.450 / 4.918 | 7 of 14 |
| Hourly refit using the *before-kickoff* status | 6.973 (+0.31%) | 5.459 | — | — |

- **The 20+ lean (re-checked with 108 games, ~55% more than Nov 24) is still
  too small to act on.** The best version moves RMSE 0.04% and helps in only
  7 of 14 weeks. The low lean has also shrunk as games piled up (−2.6 →
  −1.9). Rejected again. The "bump grows with the projection" version is
  worse.
- **The simpler 2-param refit is the most consistent idea so far.** Pulled
  toward the defaults, it wins 10 of 14 weeks, and MAE is no worse. But the
  gain is only 0.10–0.12% RMSE, a fifth of the bar. What it learns is a bit
  more Sleeper (~0.6) and less prop swing (~0.75), the same lean as Oct/Nov.
  Not shipped.
- **The hourly refit's lead is still hindsight.** With the honest status it's
  0.31% behind the defaults (Dec 15: 0.26% behind). Its full-data
  Questionable discount is 0.8 with the after-kickoff status and 0.9 with the
  before-kickoff one.

**Changed:** nothing in the calculation.

**Needs owner's decision:**
- **The `status ?? gameStatus` fix (from Dec 8 and Dec 15) still has no
  answer.** I didn't ship it. The hourly refit is 0.11% ahead of the defaults
  (needs 0.5%), about the same as last week, so there's no immediate risk of
  it being adopted automatically. If it ever is adopted, it would cut every
  player listed Questionable before kickoff by 20% based on in-game injuries.
  The fix is one line in `projectionGames` (`src/lib/projectionModel.ts`). It
  changes nothing the app shows today. Say yes and the next run ships it.
- Probably-missed injury exits in grading (Dec 8 FYI) still stand.

**Next to try:** once week 16 is final, the normal weekly re-check. Keep
tracking the shrunk 2-param refit: if its week-by-week consistency holds
through the season, consider replacing the 7-param hourly fitter with it. It
doesn't change the app unless adopted, and it chases less noise. At season's
end, re-run the per-position Sleeper share and prop weight once more on the
full season.

## 2026-12-15 — No change: week 13 was Custom's first losing week (the props ran low); centering the props doesn't fix it

**Standing (through week 13; week 14's 354 records have no results yet as of
Tuesday morning):** Custom MAE 5.49 vs ESPN 5.60 over 2,408 player-games,
closer 1,291–1,014. By position: QB 6.08 vs 6.12, RB 5.43 vs 5.58, WR 5.47 vs
5.62, TE 5.07 vs 5.13. **Week 13 (latest finished) was the first week Custom
lost:** 5.41 vs 5.36, closer 80–92 (179 games); behind at QB (6.78 vs 6.62),
WR (6.03 vs 6.01) and TE (4.16 vs 4.06), tied at RB (4.25 vs 4.26). Every
other week Custom was ahead or tied (tie in week 4).
`projectionModel.json`: refit Dec 8 on weeks 2–13 (2,258 games), not adopted:
refit 6.957 vs defaults 6.964 walk-forward RMSE (needs 0.5% to adopt; it's
0.1% ahead). The defaults are still in use.

**Why week 13 went wrong:** the prop swing. Without it, the ESPN/Sleeper
blend would have beaten ESPN that week (MAE 5.33, RMSE 6.90); with it Custom
ran 0.36 pts low on average and lost. The props' yardage swing is negative
every single week (season average −0.45 pts; −0.3 to −0.6 per week). That's
expected: sportsbook lines sit at the *median* yardage, and yardage is skewed,
so the median is below the average the projections aim for.

**Experiments (walk-forward, weeks 2–13, 2,258 games; each week uses only
what earlier weeks showed; shipped = defaults):**

| Idea | RMSE | MAE | QB / RB / WR / TE MAE | Weeks better |
|---|---|---|---|---|
| Shipped (defaults) | 6.964 | 5.435 | 6.021 / 5.351 / 5.445 / 5.006 | — |
| Center the prop swing on its earlier-weeks average, per position | 6.958 (−0.08%) | 5.480 | 6.046 / 5.391 / 5.503 / 5.045 | 5 of 12 |
| Same, one average for all positions | 6.962 (−0.03%) | 5.482 | 6.050 / 5.418 / 5.483 / 5.063 | 6 of 12 |
| Half-center, per position | 6.957 (−0.10%) | 5.455 | 6.029 / 5.369 / 5.472 / 5.022 | 6 of 12 |
| Prop shift fit to results on earlier weeks | 6.965 (+0.01%) | 5.469 | 6.048 / 5.397 / 5.473 / 5.044 | 7 of 12 |
| Same, shrunk (300-game prior) | 6.963 (−0.02%) | 5.457 | 6.035 / 5.378 / 5.465 / 5.032 | 7 of 12 |
| Per-position points offset, shrunk (100-game prior) | 6.969 (+0.08%) | 5.459 | 6.042 / 5.355 / 5.482 / 5.031 | 5 of 12 |
| Same, 300-game prior | 6.966 (+0.02%) | 5.451 | 6.034 / 5.353 / 5.471 / 5.023 | 6 of 12 |
| Hourly refit as it is | 6.957 (−0.10%) | 5.443 | — | — |
| Hourly refit using the *before-kickoff* status | 6.982 (+0.26%) | 5.464 | — | — |

- **Undoing the props' low lean doesn't help.** Every version makes MAE worse
  (5.45–5.48 vs 5.435) and none moves RMSE more than 0.1%. The low lean is
  real but it pushes typical games toward where they actually land (most
  games finish below a player's average), so taking it out trades RMSE for
  MAE. Rejected. For reference (picked with hindsight, so not a valid test),
  a flat prop weight of 0.5 or 0.75 also trades the same way: RMSE −0.17 to
  −0.26%, MAE 5.440–5.450 — consistent with Oct/Nov.
- **The hourly refit's small lead is hindsight.** As it stands it's 0.1%
  ahead of the defaults, the closest it has been. Re-run on the same 2,258
  games with the before-kickoff status (see Dec 8), it's 0.26% *behind*. The
  difference is the Questionable discount learned from in-game injuries.

**Changed:** nothing in the calculation.

**Needs owner's decision:**
- **The `status ?? gameStatus` fix from Dec 8 is more urgent now.** The hourly
  refit's walk-forward lead over the defaults (0.1%, needs 0.5%) comes from
  hindsight: with the honest status it's 0.26% behind. If the lead keeps
  growing and reaches 0.5%, the Action will adopt it automatically. Then
  every player listed Questionable before kickoff gets cut 20% (the honest
  fit is 10%), and the prop weight drops to 0.5. The fix is one line in
  `projectionGames` (`src/lib/projectionModel.ts`). It changes nothing the
  app shows today. Say yes and the next run ships it.
- Probably-missed injury exits in grading (Dec 8 FYI) still stand.

**Next to try:** once week 14 is final, check whether week 13 was a one-off
or the start of a trend (especially QB, where Custom's season edge is now only
0.04). With ~150 games at 20+ (90 now), re-check the high-projection lean. If
the status fix is approved, ship it and re-run the refit's walk-forward.

## 2026-12-08 — No change: week 13 not final yet; the Questionable discount was mostly hindsight, so it's withdrawn

**Standing (through week 12; week 13's 339 records still have no results as of
Tuesday morning, so these match the Dec 1 entry):** Custom MAE 5.49 vs ESPN
5.62 over 2,229 player-games, closer 1,211–922, ahead or tied every week (tie
in week 4). By position: QB 6.02 vs 6.08, RB 5.52 vs 5.68, WR 5.43 vs 5.59,
TE 5.14 vs 5.21. Latest finished week (12): 5.42 vs 5.65, closer 127–85.
`projectionModel.json`: unchanged since Dec 1, not adopted (refit 6.962 vs
defaults 6.960 walk-forward RMSE, 2,079 games, weeks 2–12); the defaults are
still in use.

**What I checked:** the queued question of whether players who turned
Questionable *after* kickoff differ from those listed Questionable *before*
it. The recorded `status` is his designation at the last look before kickoff;
`gameStatus` is the first look after kickoff. The fitter and every past
Questionable experiment used `gameStatus` first.

| Designation (before → after kickoff), played full game | Games | Shipped bias | RMSE | MAE |
|---|---|---|---|---|
| Healthy → Healthy | 1,603 | −0.28 | 6.99 | 5.44 |
| Questionable → Healthy (listed Q before the game) | 54 | +0.79 | 5.44 | 4.59 |
| Healthy → Questionable (turned Q after kickoff) | 33 | **+4.80** | 7.96 | 6.32 |

The whole "Questionable players run 4–5 pts high" effect comes from the
Healthy → Questionable group, and those are almost all players **hurt during
the game**: 12 of the 33 played under 20% of snaps (e.g. week 8 a QB at 2% of
snaps, 22.2 projected, 0 scored). ESPN tags a player Questionable to return
mid-game. That can't be known when the projection is made, so the discount was
leaning on hindsight. Players who were actually listed Questionable going into
the game were projected about right.

**Experiments (walk-forward, weeks 2–12, 2,079 games; each week fit only on
earlier weeks; shipped = defaults):**

| Idea | RMSE | MAE | QB / RB / WR / TE MAE | Weeks better |
|---|---|---|---|---|
| Shipped (defaults) | 6.960 | 5.438 | 5.951 / 5.442 / 5.393 / 5.074 | — |
| Questionable discount keyed on after-kickoff status (the old candidate, 10-game prior) | 6.941 (−0.27%) | 5.425 | 5.986 / 5.411 / 5.384 / 5.041 | 7 of 8 (not usable: hindsight) |
| Questionable discount keyed on before-kickoff status, 10-game prior | 6.961 (+0.01%) | 5.440 | 5.958 / 5.444 / 5.397 / 5.071 | 4 of 8 |
| Same, 20-game prior | 6.960 (0.00%) | 5.440 | 5.956 / 5.443 / 5.396 / 5.072 | 4 of 8 |

On all data, the honest (before-kickoff) multiplier is 0.96, which is basically
no discount; the hindsight one is 0.64. **The Questionable discount is
withdrawn as a candidate.** It no longer needs the single-group decision from
Nov 20.

**Changed:** nothing in the calculation.

**Needs owner's decision:**
- **The hourly refit has the same hindsight problem.** `projectionGames` in
  `src/lib/projectionModel.ts` uses `gameStatus ?? status`, so the refit's
  `questionableScale` (now 0.8) is learned from in-game injuries. It isn't
  adopted, so the app isn't affected today. But if it were adopted, every
  player listed Questionable before kickoff would be cut 20%, when the honest
  number is about 4%. Recommended fix: use `status ?? gameStatus` there (one
  line). It changes no projection the app shows, only what the refit learns.
  I left it alone because the routine's rules say a change has to clear the
  walk-forward bar, and this fix is about honesty, not accuracy. Say yes and
  the next run ships it.
- **Probably-missed injury exits in grading (FYI, not changed).** 12 of those
  33 games are players who left early (≤ 20% of snaps) without
  `injuryExit` being set, so the grading counts them as full games. They hurt
  Custom and ESPN about equally, so the standings barely move. Grading rules
  are off-limits to this routine; `recordProjections.ts`'s
  `injuryExitVerdict` is where to look if you want them caught.
- The Nov 20 question (judge a one-group change on that group's own RMSE) now
  has no candidate waiting on it. The QB Vegas total was dropped Dec 1, and
  the Questionable discount is dropped here.

**Next to try:** once week 13 is final, the normal weekly re-check. With
~150 games at 20+ projected by week 14–15, re-check the high-projection lean
(rejected Nov 24 as noise). If the `status` fix is approved, re-run the
hourly refit's walk-forward without the hindsight input.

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
