import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Users, Calendar, ClipboardList, Trophy, Plus, Play } from "lucide-react";

const quickActions = [
  {
    title: "Crear Equipo",
    description: "Agrega un nuevo equipo con sus 11 titulares y 3 suplentes",
    icon: Plus,
    path: "/teams?action=create",
    color: "bg-primary",
  },
  {
    title: "Generar Fixture",
    description: "Crea automáticamente el calendario de partidos del torneo",
    icon: Calendar,
    path: "/fixture",
    color: "bg-secondary",
  },
  {
    title: "Cargar Resultados",
    description: "Registra los goles y actualiza la tabla de posiciones",
    icon: ClipboardList,
    path: "/results",
    color: "bg-success",
  },
  {
    title: "Ver Tabla",
    description: "Consulta las posiciones y estadísticas de todos los equipos",
    icon: Trophy,
    path: "/standings",
    color: "bg-warning",
  },
];

const stats = [
  { label: "Equipos Registrados", value: "0", icon: Users, color: "text-primary" },
  { label: "Partidos Jugados", value: "0", icon: Play, color: "text-secondary" },
  { label: "Partidos Pendientes", value: "0", icon: Calendar, color: "text-warning" },
  { label: "Goles Totales", value: "0", icon: Trophy, color: "text-success" },
];

export default function Dashboard() {
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="bg-gradient-field rounded-lg p-8 text-center shadow-card">
        <h2 className="text-3xl font-bold text-primary-foreground mb-2">
          Bienvenido al Torneo Manager
        </h2>
        <p className="text-primary-foreground/90">
          Gestiona tu torneo de fútbol amateur de forma simple y profesional
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="shadow-card hover:shadow-hover transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </CardTitle>
                <Icon className={cn("h-5 w-5", stat.color)} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-2xl font-bold mb-4">Acciones Rápidas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Card 
                key={action.title} 
                className="shadow-card hover:shadow-hover transition-all hover:-translate-y-1"
              >
                <CardHeader>
                  <div className="flex items-start gap-4">
                    <div className={cn("p-3 rounded-lg", action.color)}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <CardTitle>{action.title}</CardTitle>
                      <CardDescription className="mt-1.5">
                        {action.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full">
                    <Link to={action.path}>Ir a {action.title}</Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Getting Started */}
      <Card className="shadow-card border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Play className="h-5 w-5 text-primary" />
            Comenzar tu Torneo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <span className="font-bold text-primary">1.</span>
              <span>Crea los equipos participantes con sus jugadores (11 titulares + 3 suplentes)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-primary">2.</span>
              <span>Genera automáticamente el fixture con todos los partidos</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-primary">3.</span>
              <span>Carga los resultados después de cada fecha</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-primary">4.</span>
              <span>Consulta la tabla de posiciones actualizada en tiempo real</span>
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}

function cn(...inputs: string[]) {
  return inputs.filter(Boolean).join(" ");
}
