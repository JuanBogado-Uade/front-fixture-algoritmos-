export interface Player {
  nombre: string;
  numero: number;
  rol: string; // e.g. "titular" | "suplente"
}

export interface Team {
  id: string;
  name: string;
  jugadores: Player[];
}

export interface Match {
  id: string;
  home: string; // team id
  away: string; // team id
  home_name?: string;
  away_name?: string;
  round: number; // used as date/round in backend
  home_goals?: number | null;
  away_goals?: number | null;
  played: boolean;
}

export interface StandingsEntry {
  teamId: string;
  teamName: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}
