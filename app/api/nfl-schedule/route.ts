import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

type Schedule = Record<string, Record<number, string>>;

function parseScheduleGrid(html: string): Schedule {
  const schedule: Schedule = {};

  const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  const cellRegex = /<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi;

  let weekNumbers: number[] = [];
  let headerFound = false;

  let rowMatch: RegExpExecArray | null;
  while ((rowMatch = rowRegex.exec(html)) !== null) {
    const rowHtml = rowMatch[1];
    cellRegex.lastIndex = 0;

    const cells: string[] = [];
    let cellMatch: RegExpExecArray | null;
    while ((cellMatch = cellRegex.exec(rowHtml)) !== null) {
      const val = cellMatch[1]
        .replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&')
        .replace(/&nbsp;/g, ' ')
        .replace(/[*+^]/g, '')
        .trim();
      cells.push(val);
    }

    if (cells.length === 0) continue;

    // Detect the header row: first cell = "TEAM", rest are week numbers 1–18
    if (!headerFound && cells[0].toUpperCase() === 'TEAM') {
      weekNumbers = cells.slice(1).map(Number).filter(n => n >= 1 && n <= 18);
      if (weekNumbers.length >= 17) {
        headerFound = true;
      }
      continue;
    }

    if (!headerFound) continue;

    // Skip repeated header rows (ESPN sometimes inserts them mid-table)
    if (cells[0].toUpperCase() === 'TEAM') continue;

    const abbr = cells[0].toUpperCase();
    if (!abbr || abbr.length > 5) continue;

    schedule[abbr] = {};
    for (let i = 0; i < weekNumbers.length; i++) {
      const week = weekNumbers[i];
      const val = (cells[i + 1] ?? '').trim();
      if (val && val.toUpperCase() !== 'BYE') {
        schedule[abbr][week] = val;
      }
    }
  }

  return schedule;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const year = searchParams.get('year') ?? String(new Date().getFullYear());

  if (!/^\d{4}$/.test(year)) {
    return NextResponse.json({ error: 'Invalid year format' }, { status: 400 });
  }

  const url = `https://www.espn.com/nfl/schedulegrid/_/year/${year}`;

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `ESPN returned ${response.status}. Try again or check the year.` },
        { status: 502 }
      );
    }

    const html = await response.text();
    const schedule = parseScheduleGrid(html);
    const teamCount = Object.keys(schedule).length;

    if (teamCount < 30) {
      return NextResponse.json(
        { error: `Only parsed ${teamCount} teams — ESPN page structure may have changed. Expected 32.` },
        { status: 502 }
      );
    }

    return NextResponse.json({ schedule, year, teamCount });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
