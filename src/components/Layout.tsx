import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Users, Calendar, ClipboardList, Trophy } from "lucide-react";
import { cn } from "../lib/utils";

interface LayoutProps {
  children: ReactNode;
}

const navItems = [
  { icon: Home, label: "Dashboard", path: "/" },
  { icon: Users, label: "Equipos", path: "/teams" },
  { icon: Calendar, label: "Fixture", path: "/fixture" },
  { icon: ClipboardList, label: "Resultados", path: "/results" },
  { icon: Trophy, label: "Tabla", path: "/standings" },
];

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-field border-b border-primary/20 sticky top-0 z-50 shadow-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Trophy className="h-8 w-8 text-primary-foreground" />
            <div>
              <h1 className="text-2xl font-bold text-primary-foreground">Torneo Manager</h1>
              <p className="text-sm text-primary-foreground/80">Gestión de torneos amateur</p>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-card border-b border-border shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap border-b-2",
                    isActive
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:border-muted"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>Torneo Manager - Sistema de gestión de torneos de fútbol amateur</p>
        </div>
      </footer>
    </div>
  );
}
