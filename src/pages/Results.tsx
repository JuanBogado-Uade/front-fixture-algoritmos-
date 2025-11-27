import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Badge } from "../components/ui/badge";
import { ClipboardList, Save, AlertCircle } from "lucide-react";
import { Team, Match } from "../types/tournaments";
import { toast } from "sonner";

export default function Results() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [results, setResults] = useState<Record<string, { goalsA: string; goalsB: string }>>({});

  useEffect(() => {
    const storedTeams = localStorage.getItem("teams");
    const storedMatches = localStorage.getItem("matches");
    
    if (storedTeams) setTeams(JSON.parse(storedTeams));
    if (storedMatches) setMatches(JSON.parse(storedMatches));
  }, []);

  const getTeamName = (teamId: string) => {
    return teams.find(t => t.id === teamId)?.name || "Equipo desconocido";
  };

  const dates = [...new Set(matches.map(m => m.date))].sort((a, b) => a - b);
  const matchesForDate = matches.filter(m => m.date === Number(selectedDate));

  const handleResultChange = (matchId: string, team: "A" | "B", value: string) => {
    setResults(prev => ({
      ...prev,
      [matchId]: {
        goalsA: team === "A" ? value : prev[matchId]?.goalsA || "",
        goalsB: team === "B" ? value : prev[matchId]?.goalsB || "",
      },
    }));
  };

  const saveResults = () => {
    if (!selectedDate) {
      toast.error("Selecciona una fecha");
      return;
    }

    let savedCount = 0;
    const updatedMatches = matches.map(match => {
      if (match.date === Number(selectedDate) && results[match.id]) {
        const goalsA = parseInt(results[match.id].goalsA);
        const goalsB = parseInt(results[match.id].goalsB);
        
        if (!isNaN(goalsA) && !isNaN(goalsB) && goalsA >= 0 && goalsB >= 0) {
          savedCount++;
          return {
            ...match,
            goalsA,
            goalsB,
            played: true,
          };
        }
      }
      return match;
    });

    setMatches(updatedMatches);
    localStorage.setItem("matches", JSON.stringify(updatedMatches));
    setResults({});
    toast.success(`${savedCount} resultado${savedCount !== 1 ? "s" : ""} guardado${savedCount !== 1 ? "s" : ""}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Cargar Resultados</h2>
        <p className="text-muted-foreground">Registra los goles de cada partido</p>
      </div>

      {matches.length === 0 && (
        <Card className="shadow-card border-warning">
          <CardContent className="py-8">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">No hay fixture generado</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Genera el fixture del torneo antes de cargar resultados.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {matches.length > 0 && (
        <>
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Seleccionar Fecha</CardTitle>
              <CardDescription>Elige la fecha del torneo para cargar resultados</CardDescription>
            </CardHeader>
            <CardContent>
              <Select value={selectedDate} onValueChange={setSelectedDate}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona una fecha" />
                </SelectTrigger>
                <SelectContent>
                  {dates.map(date => (
                    <SelectItem key={date} value={String(date)}>
                      Fecha {date}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {selectedDate && matchesForDate.length > 0 && (
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <ClipboardList className="h-5 w-5 text-primary" />
                    Partidos de la Fecha {selectedDate}
                  </span>
                  <Button onClick={saveResults}>
                    <Save className="mr-2 h-4 w-4" />
                    Guardar Resultados
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {matchesForDate.map(match => (
                  <div
                    key={match.id}
                    className="p-4 rounded-lg border bg-card space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{getTeamName(match.teamA)}</span>
                        <span className="text-muted-foreground">vs</span>
                        <span className="font-medium">{getTeamName(match.teamB)}</span>
                      </div>
                      {match.played && (
                        <Badge variant="default">Ya jugado</Badge>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>{getTeamName(match.teamA)}</Label>
                        <Input
                          type="number"
                          min="0"
                          placeholder="Goles"
                          value={results[match.id]?.goalsA || (match.played ? match.goalsA : "")}
                          onChange={(e) => handleResultChange(match.id, "A", e.target.value)}
                          className="mt-1.5"
                        />
                      </div>
                      <div>
                        <Label>{getTeamName(match.teamB)}</Label>
                        <Input
                          type="number"
                          min="0"
                          placeholder="Goles"
                          value={results[match.id]?.goalsB || (match.played ? match.goalsB : "")}
                          onChange={(e) => handleResultChange(match.id, "B", e.target.value)}
                          className="mt-1.5"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
