import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

type Schedule = Record<string, Record<number, string>>;

type ESPNCompetitor = {
  homeAway: 'home' | 'away';
  team: { abbreviation: string };
};

type ESPNEvent = {
  competitions: Array<{ competitors: ESPNCompetitor[] }>;
};

type ESPNScoreboard = {
  events: ESPNEvent[];
};

async function fetchWeek(year: string, week: number): Promise<ESPNEvent[]> {
  const url = `https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?limit=16&seasontype=2&week=${week}&year=${year}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) return [];
  const data: ESPNScoreboard = await res.json();
  return data.events ?? [];
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const year = searchParams.get('year') ?? String(new Date().getFullYear());

  if (!/^\d{4}$/.test(year)) {
    return NextResponse.json({ error: 'Invalid year format' }, { status: 400 });
  }

  try {
    const weeks = Array.from({ length: 18 }, (_, i) => i + 1);
    const weekResults = await Promise.all(weeks.map(w => fetchWeek(year, w)));

    const schedule: Schedule = {};
    let totalGames = 0;

    for (let i = 0; i < weeks.length; i++) {
      const week = weeks[i];
      for (const event of weekResults[i]) {
        const comp = event.competitions[0];
        if (!comp) continue;
        const home = comp.competitors.find(c => c.homeAway === 'home');
        const away = comp.competitors.find(c => c.homeAway === 'away');
        if (!home || !away) continue;

        const homeAbbr = home.team.abbreviation.toUpperCase();
        const awayAbbr = away.team.abbreviation.toUpperCase();

        if (!schedule[awayAbbr]) schedule[awayAbbr] = {};
        if (!schedule[homeAbbr]) schedule[homeAbbr] = {};

        schedule[awayAbbr][week] = `@${homeAbbr}`;
        schedule[homeAbbr][week] = awayAbbr;
        totalGames++;
      }
    }

    const teamCount = Object.keys(schedule).length;

    if (teamCount < 30) {
      return NextResponse.json(
        { error: `Only found ${teamCount} teams across ${totalGames} games. The ${year} schedule may not be published yet.` },
        { status: 502 }
      );
    }

    return NextResponse.json({ schedule, year, teamCount });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
