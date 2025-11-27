import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Trophy, Medal, Award, AlertCircle } from "lucide-react";
import { Team, Match } from "../types/tournaments";


export default function Standings() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);

  useEffect(() => {
    const storedTeams = localStorage.getItem("teams");
    const storedMatches = localStorage.getItem("matches");
    
    if (storedTeams) setTeams(JSON.parse(storedTeams));
    if (storedMatches) setMatches(JSON.parse(storedMatches));
  }, []);

  const standings = calculateStandings(teams, matches);
  const hasPlayedMatches = matches.some(m => m.played);

  const getPositionIcon = (position: number) => {
    if (position === 1) return <Trophy className="h-5 w-5 text-warning" />;
    if (position === 2) return <Medal className="h-5 w-5 text-muted-foreground" />;
    if (position === 3) return <Award className="h-5 w-5 text-warning/60" />;
    return null;
  };

  const getPositionColor = (position: number) => {
    if (position === 1) return "bg-warning/10";
    if (position === 2) return "bg-muted/50";
    if (position === 3) return "bg-warning/5";
    return "";
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Tabla de Posiciones</h2>
        <p className="text-muted-foreground">Estadísticas y clasificación del torneo</p>
      </div>

      {!hasPlayedMatches && (
        <Card className="shadow-card border-warning">
          <CardContent className="py-8">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">No hay partidos jugados aún</p>
                <p className="text-sm text-muted-foreground mt-1">
                  La tabla se actualizará automáticamente cuando cargues los resultados de los partidos.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {standings.length > 0 && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              Clasificación General
            </CardTitle>
            <CardDescription>
              Ordenado por puntos, diferencia de gol y goles a favor
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">Pos</TableHead>
                    <TableHead>Equipo</TableHead>
                    <TableHead className="text-center">PJ</TableHead>
                    <TableHead className="text-center">PG</TableHead>
                    <TableHead className="text-center">PE</TableHead>
                    <TableHead className="text-center">PP</TableHead>
                    <TableHead className="text-center">GF</TableHead>
                    <TableHead className="text-center">GC</TableHead>
                    <TableHead className="text-center">DG</TableHead>
                    <TableHead className="text-center font-bold">PTS</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {standings.map((entry, index) => {
                    const position = index + 1;
                    return (
                      <TableRow
                        key={entry.teamId}
                        className={getPositionColor(position)}
                      >
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {getPositionIcon(position)}
                            <span>{position}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{entry.teamName}</TableCell>
                        <TableCell className="text-center">{entry.played}</TableCell>
                        <TableCell className="text-center">{entry.won}</TableCell>
                        <TableCell className="text-center">{entry.drawn}</TableCell>
                        <TableCell className="text-center">{entry.lost}</TableCell>
                        <TableCell className="text-center">{entry.goalsFor}</TableCell>
                        <TableCell className="text-center">{entry.goalsAgainst}</TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant={
                              entry.goalDifference > 0
                                ? "default"
                                : entry.goalDifference < 0
                                ? "destructive"
                                : "secondary"
                            }
                          >
                            {entry.goalDifference > 0 ? "+" : ""}
                            {entry.goalDifference}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center font-bold text-lg">
                          {entry.points}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {standings.length > 0 && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-sm">Leyenda</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
              <div>
                <span className="font-medium">PJ:</span> Partidos Jugados
              </div>
              <div>
                <span className="font-medium">PG:</span> Partidos Ganados
              </div>
              <div>
                <span className="font-medium">PE:</span> Partidos Empatados
              </div>
              <div>
                <span className="font-medium">PP:</span> Partidos Perdidos
              </div>
              <div>
                <span className="font-medium">GF:</span> Goles a Favor
              </div>
              <div>
                <span className="font-medium">GC:</span> Goles en Contra
              </div>
              <div>
                <span className="font-medium">DG:</span> Diferencia de Gol
              </div>
              <div>
                <span className="font-medium">PTS:</span> Puntos
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
