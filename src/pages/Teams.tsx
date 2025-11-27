import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Badge } from "../components/ui/badge";
import { Users, Plus, Trash2, Edit, Save, X } from "lucide-react";
import { Team, Player } from "../types/tournaments";
import { toast } from "sonner";

export default function Teams() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [teams, setTeams] = useState<Team[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [teamName, setTeamName] = useState("");
  const [titulares, setTitulares] = useState<string[]>(Array(11).fill(""));
  const [suplentes, setSuplentes] = useState<string[]>(Array(3).fill(""));
    console.log("Los equipos que viene del fetch:",teams);
  useEffect(() => {

    const fetchTeams = async() => {
      const response = await fetch('http://127.0.0.1:8000/api/teams/');
      const data = await response.json();
      console.log(data);
      
      setTeams(data);
    
    }
    fetchTeams();
    
    if (searchParams.get("action") === "create") {
      setIsCreating(true);
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const saveTeam = () => {
    console.log("Guardando equipo...");
    
    if (!teamName.trim()) {
      toast.error("Ingresa un nombre para el equipo");
      return;
    }

    console.log("----titulares y suplentes----");
    
    const allTitularesComplete = titulares.every(p => p.trim());
    const allSuplentesComplete = suplentes.every(p => p.trim());
    console.log(allSuplentesComplete, allTitularesComplete);

    if (!allTitularesComplete) {
      toast.error("Completa los 11 jugadores titulares");
      return;
    }

    if (!allSuplentesComplete) {
      toast.error("Completa los 3 jugadores suplentes");
      return;
    }



    const jugadores: Player[] = [
      ...titulares.map((name, i) => ({
        numero: i+1,
        nombre: name.trim(),
        rol: 'titular',
      })),
      ...suplentes.map((name, i) => ({
        numero: i+12,
        nombre: name.trim(),
        rol: 'suplente',
      })),
    ];
  // console.log('players', players);
  

    if (editingTeamId) {
      const updated = teams.map(t =>
        t.id === editingTeamId ? { ...t, name: teamName, jugadores } : t
      );
      setTeams(updated);
      localStorage.setItem("teams", JSON.stringify(updated));
      toast.success("Equipo actualizado correctamente");
      setEditingTeamId(null);
    } else {
      const newTeam: Team = {
        name: teamName,
        jugadores,
      };
      const updated = [...teams, newTeam];
      setTeams(updated);
      // localStorage.setItem("teams", JSON.stringify(updated));
      // toast.success("Equipo creado correctamente");
      // fetch para guardar en el backend 
      const createTeam = async() => {
        const response = await fetch('http://127.0.0.1:8000/api/teams/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(newTeam),
        });
        if (response.ok) {
          const data = await response.json();
          console.log('Equipo creado:', data);
          toast.success("Equipo creado correctamente");
          // actualizar la lista de equipos con el nuevo equipo que viene del backend
          setTeams(prevTeams => [...prevTeams, data]);
        } else {
          console.error('Error al crear el equipo');
          toast.error("Error al crear el equipo");
        }
      };
      createTeam();
    }

    resetForm();
  };

  const deleteTeam = (id: string) => {
    fetch(`http://localhost:8000/api/teams/${id}`, {
      method: 'DELETE',
    })
    .then(response => {
      if (response.ok) {
        const updated = teams.filter(t => t.id !== id);
        setTeams(updated);
        // localStorage.setItem("teams", JSON.stringify(updated));
        toast.success("Equipo eliminado correctamente");
      } else {
        console.error('Error al eliminar el equipo');
        toast.error("Error al eliminar el equipo");
      }
    })
    .catch(error => {
      console.error('Error al eliminar el equipo:', error);
      toast.error("Error al eliminar el equipo");
    });   

  
  };

  const editTeam = (team: Team) => {
    setEditingTeamId(team.id);
    setTeamName(team.name);
    setTitulares(team.titulares);
    setSuplentes(team.suplentes);
    setIsCreating(true);
    
  };
  console.log('titulares',titulares);

  const resetForm = () => {
    setIsCreating(false);
    setEditingTeamId(null);
    setTeamName("");
    setTitulares(Array(11).fill(""));
    setSuplentes(Array(3).fill(""));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Equipos</h2>
          <p className="text-muted-foreground">Gestiona los equipos del torneo</p>
        </div>
        {!isCreating && (
          <Button onClick={() => setIsCreating(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Crear Equipo
          </Button>
        )}
      </div>

      {isCreating && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{editingTeamId ? "Editar Equipo" : "Crear Nuevo Equipo"}</span>
              <Button variant="ghost" size="sm" onClick={resetForm}>
                <X className="h-4 w-4" />
              </Button>
            </CardTitle>
            <CardDescription>
              Completa todos los campos para crear el equipo
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="teamName">Nombre del Equipo</Label>
              <Input
                id="teamName"
                placeholder="Ej: Los Leones FC"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="mt-1.5"
              />
            </div>

            <div>
              <Label className="mb-3 block">Jugadores Titulares (11)</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {titulares.map((name, i) => (
                  <Input
                    key={i}
                    placeholder={`Titular ${i + 1}`}
                    value={name}
                    onChange={(e) => {
                      const updated = [...titulares];
                      updated[i] = e.target.value;
                      setTitulares(updated);
                    }}
                  />
                ))}
              </div>
            </div>

            <div>
              <Label className="mb-3 block">Jugadores Suplentes (3)</Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {suplentes.map((name, i) => (
                  <Input
                    key={i}
                    placeholder={`Suplente ${i + 1}`}
                    value={name}
                    onChange={(e) => {
                      const updated = [...suplentes];
                      updated[i] = e.target.value;
                      setSuplentes(updated);
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Button onClick={saveTeam} className="flex-1">
                <Save className="mr-2 h-4 w-4" />
                {editingTeamId ? "Actualizar" : "Guardar"} Equipo
              </Button>
              <Button variant="outline" onClick={resetForm}>
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {teams.length === 0 && !isCreating && (
        <Card className="shadow-card">
          <CardContent className="py-12 text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">No hay equipos registrados aún</p>
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Crear tu Primer Equipo
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {teams.map((team) => (
          <Card key={team.id} className="shadow-card hover:shadow-hover transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    {team.name}
                  </CardTitle>
                  {/* <CardDescription className="mt-1">
                    {team.players.length} jugadores
                  </CardDescription> */}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Badge variant="default" className="bg-primary">Titulares</Badge>
                </div>
                <div className="space-y-1 text-sm">
                  {
                  
                    team.jugadores.map(p => p.rol === "titular" && (
                      <div key={p.numero} className="text-muted-foreground">
                        <span>• {p.numero}</span>
                        <span> {p.nombre}</span>
                        
                        </div>
                    )
                  )
                  }
              
                
                </div>
              </div>

              <div>
                <div className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Badge variant="secondary">Suplentes</Badge>
                </div>
                <div className="space-y-1 text-sm">
                  {team.jugadores
                    .map(p => p.rol === "suplente" && (
                      <div key={p.numero} className="text-muted-foreground">
                        <span>• {p.numero}</span>
                        <span> {p.nombre}</span>
                        
                        </div>
                    ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => editTeam(team)}>
                  <Edit className="mr-2 h-3 w-3" />
                  Editar
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteTeam(team.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
