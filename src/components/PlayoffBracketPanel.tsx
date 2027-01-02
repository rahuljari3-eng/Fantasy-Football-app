import { Trophy } from "lucide-react";
import type { PlayoffGame, PlayoffSide, StandingRow } from "../lib/leagueSchedule";

/** The league's playoff structure as ESPN has it: the winners bracket (with
 * its placement games) and the losers' consolation ladder, one column per
 * week, live scores while a week is being played. */
export function PlayoffBracketPanel({
  games,
  standings,
  myTeamId,
  currentWeek,
}: {
  games: PlayoffGame[];
  standings: StandingRow[];
  myTeamId: number;
  currentWeek: number;
}) {
  if (!games.length) {
    return <div className="text-sm text-[#98989D] italic">ESPN hasn't set the playoff bracket yet.</div>;
  }
  const teams = new Map(standings.map((s) => [s.teamId, s]));

  const winners = games.filter((g) => g.tier === "winners");
  const winnerWeeks = [...new Set(winners.map((g) => g.week))].sort((a, b) => a - b);
  const finalWeek = winnerWeeks[winnerWeeks.length - 1];
  const roundName = (week: number) => {
    const fromEnd = winnerWeeks.length - 1 - winnerWeeks.indexOf(week);
    return ["Championship", "Semifinals", "Quarterfinals"][fromEnd] ?? `Round ${winnerWeeks.indexOf(week) + 1}`;
  };

  // The week each playoff team was knocked out of the winners bracket -- how
  // the final week's placement games are named (semifinal losers play for
  // 3rd, quarterfinal losers for 5th).
  const knockedOut = new Map<number, number>();
  winners.forEach((g) => {
    if (g.winnerId == null || !g.away) return;
    knockedOut.set(g.winnerId === g.home.teamId ? g.away.teamId : g.home.teamId, g.week);
  });
  const placementLabels = new Map<PlayoffGame, string>();
  const finalPlacement = games
    .filter((g) => g.tier === "winnersConsolation" && g.week === finalWeek && g.away)
    .map((g) => ({ g, out: knockedOut.get(g.home.teamId), same: knockedOut.get(g.home.teamId) === knockedOut.get(g.away!.teamId) }))
    .sort((a, b) => (b.out ?? 0) - (a.out ?? 0));
  if (finalPlacement.every((p) => p.same && p.out != null)) {
    finalPlacement.forEach((p, i) => placementLabels.set(p.g, `${3 + 2 * i}${["rd", "th"][Math.min(i, 1)]} place`));
  }

  const championship = winners.find((g) => g.week === finalWeek && g.away);
  const champion = championship?.winnerId != null ? teams.get(championship.winnerId) : undefined;

  const columns = (tiers: PlayoffGame["tier"][], label: (week: number) => string) => {
    const inTiers = games.filter((g) => tiers.includes(g.tier));
    const weeks = [...new Set(inTiers.map((g) => g.week))].sort((a, b) => a - b);
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {weeks.map((week) => {
          // Bracket games first, byes after them, placement games last.
          const weekGames = inTiers
            .filter((g) => g.week === week)
            .sort((a, b) => Number(a.tier !== "winners") - Number(b.tier !== "winners") || Number(!a.away) - Number(!b.away));
          return (
            <div key={week} className="space-y-2 min-w-0">
              <div className="text-xs uppercase tracking-wide text-[#98989D]">
                {label(week)} · Week {week}
                {week === currentWeek && <span className="text-[#C9A227]"> · this week</span>}
              </div>
              {weekGames.map((g, i) => (
                <GameCard
                  key={`${g.week}-${g.home.teamId}-${i}`}
                  game={g}
                  label={g.tier === "winnersConsolation" ? placementLabels.get(g) ?? "Consolation" : undefined}
                  teams={teams}
                  myTeamId={myTeamId}
                  isCurrentWeek={week === currentWeek}
                />
              ))}
            </div>
          );
        })}
      </div>
    );
  };

  const losersWeeks = [...new Set(games.filter((g) => g.tier === "losersConsolation").map((g) => g.week))].sort((a, b) => a - b);

  return (
    <div className="space-y-6">
      {champion && (
        <div className="flex items-center gap-2 bg-[#1C1C1E] border border-[#C9A227]/60 rounded-xl p-4">
          <Trophy size={18} className="text-[#C9A227] shrink-0" />
          <span className="font-semibold text-[#C9A227]">
            {champion.name}
            {champion.teamId === myTeamId ? " (You)" : ""} won the championship
          </span>
        </div>
      )}
      <section className="space-y-3">
        <h3 className="font-semibold">Winners bracket</h3>
        {columns(["winners", "winnersConsolation"], roundName)}
      </section>
      {losersWeeks.length > 0 && (
        <section className="space-y-3">
          <div>
            <h3 className="font-semibold">Losers bracket</h3>
            <p className="text-xs text-[#98989D] mt-0.5">The teams that missed the playoffs, playing ESPN's consolation ladder.</p>
          </div>
          {columns(["losersConsolation"], (week) => `Round ${losersWeeks.indexOf(week) + 1}`)}
        </section>
      )}
    </div>
  );
}

function GameCard({
  game,
  label,
  teams,
  myTeamId,
  isCurrentWeek,
}: {
  game: PlayoffGame;
  label?: string;
  teams: Map<number, StandingRow>;
  myTeamId: number;
  isCurrentWeek: boolean;
}) {
  const involvesMe = game.home.teamId === myTeamId || game.away?.teamId === myTeamId;
  const decided = game.winnerId != null;
  const started = game.home.points > 0 || (game.away?.points ?? 0) > 0;
  const state = !game.away ? "Bye" : decided ? "Final" : isCurrentWeek && started ? "Live" : "Upcoming";

  return (
    <div className={`bg-[#1C1C1E] border rounded-xl p-3 ${involvesMe ? "border-[#C9A227]/60" : "border-[#38383A]"}`}>
      <div className="flex items-center justify-between text-[11px] mb-1.5">
        <span className="text-[#98989D]">{label ?? ""}</span>
        <span className={state === "Live" ? "text-emerald-400" : "text-[#636366]"}>{state}</span>
      </div>
      <TeamRow side={game.home} game={game} teams={teams} myTeamId={myTeamId} />
      {game.away ? (
        <TeamRow side={game.away} game={game} teams={teams} myTeamId={myTeamId} />
      ) : (
        <div className="text-xs text-[#636366] italic pl-7 pt-1">Advances without playing</div>
      )}
    </div>
  );
}

function TeamRow({
  side,
  game,
  teams,
  myTeamId,
}: {
  side: PlayoffSide;
  game: PlayoffGame;
  teams: Map<number, StandingRow>;
  myTeamId: number;
}) {
  const team = teams.get(side.teamId);
  const isMe = side.teamId === myTeamId;
  const lost = game.winnerId != null && game.winnerId !== side.teamId;
  const won = game.winnerId === side.teamId;
  return (
    <div className={`flex items-center justify-between gap-2 py-1 text-sm ${lost ? "opacity-50" : ""}`}>
      <div className="flex items-center gap-2 min-w-0">
        <span className="mono-font text-[11px] text-[#98989D] w-5 text-right shrink-0">{team?.seed ?? ""}</span>
        <span className={`truncate ${isMe ? "text-[#C9A227]" : ""} ${won ? "font-semibold" : ""}`}>
          {team?.name ?? `Team ${side.teamId}`}
          {isMe ? " (You)" : ""}
        </span>
      </div>
      {game.away && (
        <span className="mono-font shrink-0 text-right">
          <span className={won ? "font-semibold" : ""}>{side.points.toFixed(1)}</span>
          {side.projected != null && <span className="text-[11px] text-[#636366] ml-1.5">proj {side.projected.toFixed(1)}</span>}
        </span>
      )}
    </div>
  );
}
