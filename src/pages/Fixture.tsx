import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Calendar, RefreshCw, AlertCircle } from "lucide-react";
import { Team, Match } from "../types/tournaments";
import { toast } from "sonner";

export default function Fixture() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);

  useEffect(() => {
    const fetchTeams = async() => {
      const resp = await fetch("http://127.0.0.1:8000/api/teams",{
        method: "GET",
      })
      .then(response => response.json())
      .then(data => {
        setTeams(data);
        
      })
      .catch(error => {
        console.error("Error fetching teams:", error);
      });
    }
    fetchTeams();

    const fetchFixture = async() => {
      try {
        const res = await fetch("http://127.0.0.1:8000/api/fixture", { method: "GET" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        // Backend structure (see state.json):
        // { id, home, away, home_name, away_name, round, home_goals, away_goals, played }
        // Map to frontend Match type: { id, date, teamA, teamB, goalsA, goalsB, played }
        const mapped: Match[] = data.map((m: any) => ({
          id: m.id,
          date: m.round,
          teamA: m.home,
          teamB: m.away,
          goalsA: m.home_goals ?? undefined,
          goalsB: m.away_goals ?? undefined,
          played: !!m.played,
        }));
        setMatches(mapped);
      } catch (error) {
        console.error("Error fetching fixture:", error);
      }
    };
    fetchFixture();
  }, []);
  console.log('teams', teams);
  console.log('matches', matches);
  


  const handleGenerateFixture = () => {
    if (teams.length < 2) {
      toast.error("Necesitas al menos 2 equipos para generar el fixture");
      return;
    }
    const generateMatches = async() => {
      try {
        const res = await fetch("http://127.0.0.1:8000/api/fixture/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ teams }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        toast.success("Fixture generado correctamente");
      } catch (error) {
        console.error("Error generating fixture:", error);
        toast.error("Error al generar el fixture");
      }
    };
    generateMatches();
  };

  const getTeamName = (teamId: string) => {
    return teams.find(t => t.id === teamId)?.name || "Equipo desconocido";
  };

  const groupMatchesByDate = () => {
    const grouped: Record<number, Match[]> = {};
    matches.forEach(match => {
      if (!grouped[match.date]) grouped[match.date] = [];
      grouped[match.date].push(match);
    });
    return grouped;
  };

  const groupedMatches = groupMatchesByDate();
  // Compute rounds/dates dynamically from matches grouped by "date" (we use round as date)
  const dates = Object.keys(groupedMatches).map(Number).sort((a, b) => a - b);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Fixture del Torneo</h2>
          <p className="text-muted-foreground">Calendario de partidos</p>
        </div>
        <Button onClick={handleGenerateFixture}>
          <RefreshCw className="mr-2 h-4 w-4" />
          {matches.length > 0 ? "Regenerar" : "Generar"} Fixture
        </Button>
      </div>

      {teams.length < 2 && (
        <Card className="shadow-card border-warning">
          <CardContent className="py-8">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">No hay suficientes equipos</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Necesitas crear al menos 2 equipos para generar el fixture del torneo.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {matches.length === 0 && teams.length >= 2 && (
        <Card className="shadow-card">
          <CardContent className="py-12 text-center">
            <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">
              El fixture aún no ha sido generado
            </p>
            <Button onClick={handleGenerateFixture}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Generar Fixture Automáticamente
            </Button>
          </CardContent>
        </Card>
      )}

      {dates.length > 0 && (
        <div className="space-y-6">
          {dates.map(dateNum => (
            <Card key={dateNum} className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  Fecha {dateNum}
                </CardTitle>
                <CardDescription>
                  {/* {groupedMatches[dateNum].length} {groupedMatches[dateNum].length === 1 ? "partido" : "partidos"} */}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {groupedMatches[dateNum]?.map(match => (
                    <div
                      key={match.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="text-right flex-1 font-medium">
                          {getTeamName(match.teamA)}
                        </div>
                        <div className="flex items-center gap-2 px-4">
                          {match.played ? (
                            <div className="flex items-center gap-2 font-bold text-lg">
                              <span>{match.goalsA ?? "-"}</span>
                              <span className="text-muted-foreground">-</span>
                              <span>{match.goalsB ?? "-"}</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground font-medium">vs</span>
                          )}
                        </div>
                        <div className="text-left flex-1 font-medium">
                          {getTeamName(match.teamB)}
                        </div>
                      </div>
                      <Badge variant={match.played ? "default" : "secondary"} className="ml-4">
                        {match.played ? "Jugado" : "Pendiente"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
