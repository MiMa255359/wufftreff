import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { PawPrint, LayoutDashboard, MessageSquare, Bot, LogOut, Menu, X, CalendarDays, Shield, ShoppingBag, Scale, Phone, Activity, Camera, Users, Bell, Target, Star, FileText, Stethoscope } from "lucide-react";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Meine Tiere", icon: LayoutDashboard },
  { href: "/appointments", label: "Termine", icon: CalendarDays },
  { href: "/health", label: "Gesundheit", icon: Scale },
  { href: "/activities", label: "Aktivitäten", icon: Activity },
  { href: "/activity-goals", label: "Ziele", icon: Target },
  { href: "/photos", label: "Fotos", icon: Camera },
  { href: "/medication-reminders", label: "Medikamente", icon: Bell },
  { href: "/insurances", label: "Versicherungen", icon: Shield },
  { href: "/vet-reviews", label: "Bewertungen", icon: Star },
  { href: "/vet-booking", label: "Terminbuchung", icon: Stethoscope },
  { href: "/forum", label: "Forum", icon: MessageSquare },
  { href: "/ai-assistant", label: "KI-Assistent", icon: Bot },
  { href: "/shop", label: "Shop", icon: ShoppingBag },
  { href: "/household", label: "Haushalt", icon: Users },
  { href: "/vaccination-export", label: "Impfpass", icon: FileText },
  { href: "/emergency", label: "Notfall", icon: Phone },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, logout } = useAuth();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isHome = location === "/";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-background/80 border-b border-border/50">
        <div className="container flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <PawPrint className="w-5 h-5 text-primary" />
            </div>
            <span className="font-serif text-xl font-semibold tracking-tight text-foreground">
              PetPal
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-0.5 overflow-x-auto">
            {navItems.map((item) => {
              const isActive = location.startsWith(item.href);
              return (
                <Link key={item.href} href={item.href}>
                  <span
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium tracking-wide transition-all whitespace-nowrap ${
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <item.icon className="w-3.5 h-3.5" />
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Auth */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground tracking-wide">
                  {user?.name || "Benutzer"}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => logout()}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <Button
                variant="default"
                size="sm"
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
                onClick={() => { window.location.href = getLoginUrl(); }}
              >
                Anmelden
              </Button>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-muted/50"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-border/50 bg-background/95 backdrop-blur-md">
            <nav className="container py-4 flex flex-col gap-1">
              {navItems.map((item) => {
                const isActive = location.startsWith(item.href);
                return (
                  <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)}>
                    <span
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium tracking-wide transition-all ${
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                      }`}
                    >
                      <item.icon className="w-4 h-4" />
                      {item.label}
                    </span>
                  </Link>
                );
              })}
              <div className="border-t border-border/50 pt-3 mt-2">
                {isAuthenticated ? (
                  <button
                    onClick={() => { logout(); setMobileMenuOpen(false); }}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 w-full"
                  >
                    <LogOut className="w-4 h-4" />
                    Abmelden
                  </button>
                ) : (
                  <Button
                    variant="default"
                    size="sm"
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                    onClick={() => { window.location.href = getLoginUrl(); }}
                  >
                    Anmelden
                  </Button>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      {isHome && (
        <footer className="border-t border-border/50 py-8">
          <div className="container text-center">
            <p className="text-sm text-muted-foreground tracking-wide">
              PetPal — Dein digitaler Haustierbegleiter
            </p>
          </div>
        </footer>
      )}
    </div>
  );
}
