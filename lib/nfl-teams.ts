export type TeamMapping = {
  id: number;
  espnAbbr: string;
  nflName: string;
  conf: 'AFC' | 'NFC';
  div: 'North' | 'South' | 'East' | 'West';
  mflId: number;
};

export const NFL_TEAMS: TeamMapping[] = [
  // AFC North
  { id: 1,  espnAbbr: 'BAL', nflName: 'Baltimore Ravens',       conf: 'AFC', div: 'North', mflId: 1  },
  { id: 2,  espnAbbr: 'CIN', nflName: 'Cincinnati Bengals',     conf: 'AFC', div: 'North', mflId: 2  },
  { id: 3,  espnAbbr: 'CLE', nflName: 'Cleveland Browns',       conf: 'AFC', div: 'North', mflId: 3  },
  { id: 4,  espnAbbr: 'PIT', nflName: 'Pittsburgh Steelers',    conf: 'AFC', div: 'North', mflId: 4  },
  // AFC South
  { id: 5,  espnAbbr: 'IND', nflName: 'Indianapolis Colts',     conf: 'AFC', div: 'South', mflId: 5  },
  { id: 6,  espnAbbr: 'TEN', nflName: 'Tennessee Titans',       conf: 'AFC', div: 'South', mflId: 6  },
  { id: 7,  espnAbbr: 'HOU', nflName: 'Houston Texans',         conf: 'AFC', div: 'South', mflId: 7  },
  { id: 8,  espnAbbr: 'JAX', nflName: 'Jacksonville Jaguars',   conf: 'AFC', div: 'South', mflId: 8  },
  // AFC West
  { id: 9,  espnAbbr: 'DEN', nflName: 'Denver Broncos',         conf: 'AFC', div: 'West',  mflId: 9  },
  { id: 10, espnAbbr: 'KC',  nflName: 'Kansas City Chiefs',     conf: 'AFC', div: 'West',  mflId: 10 },
  { id: 11, espnAbbr: 'LAC', nflName: 'Los Angeles Chargers',   conf: 'AFC', div: 'West',  mflId: 11 },
  { id: 12, espnAbbr: 'LV',  nflName: 'Las Vegas Raiders',      conf: 'AFC', div: 'West',  mflId: 12 },
  // AFC East
  { id: 13, espnAbbr: 'MIA', nflName: 'Miami Dolphins',         conf: 'AFC', div: 'East',  mflId: 13 },
  { id: 14, espnAbbr: 'NE',  nflName: 'New England Patriots',   conf: 'AFC', div: 'East',  mflId: 14 },
  { id: 15, espnAbbr: 'NYJ', nflName: 'New York Jets',          conf: 'AFC', div: 'East',  mflId: 15 },
  { id: 16, espnAbbr: 'BUF', nflName: 'Buffalo Bills',          conf: 'AFC', div: 'East',  mflId: 16 },
  // NFC North
  { id: 17, espnAbbr: 'DET', nflName: 'Detroit Lions',          conf: 'NFC', div: 'North', mflId: 17 },
  { id: 18, espnAbbr: 'MIN', nflName: 'Minnesota Vikings',      conf: 'NFC', div: 'North', mflId: 18 },
  { id: 19, espnAbbr: 'CHI', nflName: 'Chicago Bears',          conf: 'NFC', div: 'North', mflId: 19 },
  { id: 20, espnAbbr: 'GB',  nflName: 'Green Bay Packers',      conf: 'NFC', div: 'North', mflId: 20 },
  // NFC South
  { id: 21, espnAbbr: 'CAR', nflName: 'Carolina Panthers',      conf: 'NFC', div: 'South', mflId: 21 },
  { id: 22, espnAbbr: 'ATL', nflName: 'Atlanta Falcons',        conf: 'NFC', div: 'South', mflId: 22 },
  { id: 23, espnAbbr: 'TB',  nflName: 'Tampa Bay Buccaneers',   conf: 'NFC', div: 'South', mflId: 23 },
  { id: 24, espnAbbr: 'NO',  nflName: 'New Orleans Saints',     conf: 'NFC', div: 'South', mflId: 24 },
  // NFC West
  { id: 25, espnAbbr: 'LAR', nflName: 'Los Angeles Rams',       conf: 'NFC', div: 'West',  mflId: 25 },
  { id: 26, espnAbbr: 'SEA', nflName: 'Seattle Seahawks',       conf: 'NFC', div: 'West',  mflId: 26 },
  { id: 27, espnAbbr: 'ARI', nflName: 'Arizona Cardinals',      conf: 'NFC', div: 'West',  mflId: 27 },
  { id: 28, espnAbbr: 'SF',  nflName: 'San Francisco 49ers',    conf: 'NFC', div: 'West',  mflId: 28 },
  // NFC East
  { id: 29, espnAbbr: 'DAL', nflName: 'Dallas Cowboys',         conf: 'NFC', div: 'East',  mflId: 29 },
  { id: 30, espnAbbr: 'NYG', nflName: 'New York Giants',        conf: 'NFC', div: 'East',  mflId: 30 },
  { id: 31, espnAbbr: 'WSH', nflName: 'Washington Commanders',  conf: 'NFC', div: 'East',  mflId: 31 },
  { id: 32, espnAbbr: 'PHI', nflName: 'Philadelphia Eagles',    conf: 'NFC', div: 'East',  mflId: 32 },
];

export const DIVISIONS = [
  { conf: 'AFC' as const, div: 'North' as const },
  { conf: 'AFC' as const, div: 'South' as const },
  { conf: 'AFC' as const, div: 'West' as const },
  { conf: 'AFC' as const, div: 'East' as const },
  { conf: 'NFC' as const, div: 'North' as const },
  { conf: 'NFC' as const, div: 'South' as const },
  { conf: 'NFC' as const, div: 'West' as const },
  { conf: 'NFC' as const, div: 'East' as const },
];

export function teamsInDivision(mappings: TeamMapping[], conf: 'AFC' | 'NFC', div: string) {
  return mappings.filter(t => t.conf === conf && t.div === div);
}
