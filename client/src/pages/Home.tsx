import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { PawPrint, Shield, MessageSquare, Bot, Heart, Calendar, ShoppingBag, Phone, Scale } from "lucide-react";

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <section className="gradient-bg py-24 md:py-32 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-primary/5 blur-2xl" />
        <div className="absolute bottom-10 right-10 w-40 h-40 rounded-full bg-secondary/30 blur-3xl" />
        <div className="absolute top-1/2 left-1/3 w-24 h-24 rounded-full bg-accent/20 blur-2xl" />

        <div className="container relative">
          <div className="max-w-3xl mx-auto text-center">
            {/* Bracket accent */}
            <div className="inline-block bracket-accent px-6 py-2 mb-8">
              <span className="text-xs font-sans tracking-[0.3em] uppercase text-muted-foreground">
                Dein digitaler Haustierbegleiter
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-serif font-semibold leading-tight mb-6">
              Alles für dein Haustier,{" "}
              <span className="italic text-primary">an einem Ort</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground font-light leading-relaxed mb-10 max-w-2xl mx-auto">
              Verwalte Impfungen, Gesundheitsdaten und Tierarztbesuche digital.
              Tausche dich mit anderen Tierliebhabern aus und erhalte KI-gestützte
              Gesundheitsberatung.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {isAuthenticated ? (
                <Link href="/dashboard">
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-base">
                    <LayoutDashboardIcon className="w-5 h-5 mr-2" />
                    Zum Dashboard
                  </Button>
                </Link>
              ) : (
                <Button
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-base"
                  onClick={() => { window.location.href = getLoginUrl(); }}
                >
                  <PawPrint className="w-5 h-5 mr-2" />
                  Kostenlos starten
                </Button>
              )}
              <Link href="/forum">
                <Button variant="outline" size="lg" className="px-8 py-6 text-base border-primary/30 hover:bg-primary/5">
                  <MessageSquare className="w-5 h-5 mr-2" />
                  Forum entdecken
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-28">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-semibold mb-4">
              Was PetPal bietet
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Alle wichtigen Funktionen für verantwortungsvolle Haustierbesitzer
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={Shield}
              title="Digitaler Heimtierausweis"
              description="Impfungen, Medikamente und Gesundheitsdaten deines Tieres sicher und übersichtlich digital verwalten."
              color="primary"
            />
            <FeatureCard
              icon={Calendar}
              title="Erinnerungen"
              description="Nie wieder einen Impftermin oder Tierarztbesuch vergessen – automatische Erinnerungen halten dich auf dem Laufenden."
              color="secondary"
            />
            <FeatureCard
              icon={Heart}
              title="Tierprofil mit Foto"
              description="Lege Profile für all deine Haustiere an – mit Foto, Rasse, Geburtsdatum und allen wichtigen Details."
              color="accent"
            />
            <FeatureCard
              icon={MessageSquare}
              title="Community-Forum"
              description="Tausche dich mit anderen Tierliebhabern aus – ob Hunde, Katzen, Pferde oder Kleintiere."
              color="primary"
            />
            <FeatureCard
              icon={Bot}
              title="KI-Gesundheitsassistent"
              description="Stelle Fragen zu Symptomen, Vergiftungen oder Ernährung und erhalte sofort hilfreiche Antworten."
              color="secondary"
            />
            <FeatureCard
              icon={PawPrint}
              title="Mehrere Haustiere"
              description="Verwalte alle deine Tiere an einem Ort – egal ob du einen oder zehn pelzige Freunde hast."
              color="accent"
            />
            <FeatureCard
              icon={Shield}
              title="Versicherungen"
              description="Krankenversicherung und Haftpflicht deines Tieres übersichtlich verwalten mit allen Policen-Details."
              color="primary"
            />
            <FeatureCard
              icon={Scale}
              title="Gewicht & Ernährung"
              description="Tracke das Gewicht deines Tieres und verwalte Fütterungspläne für eine optimale Ernährung."
              color="secondary"
            />
            <FeatureCard
              icon={Phone}
              title="Notfallkontakte"
              description="Wichtige Nummern für den Ernstfall: Tierärztlicher Notdienst, Giftnotruf und Tierkliniken."
              color="accent"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 gradient-bg">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-serif font-semibold mb-6">
              Bereit für bessere Tierpflege?
            </h2>
            <p className="text-muted-foreground text-lg mb-8">
              Schließe dich tausenden Tierliebhabern an und bringe die Gesundheitsvorsorge deines Haustieres auf das nächste Level.
            </p>
            {!isAuthenticated && (
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-10 py-6 text-base"
                onClick={() => { window.location.href = getLoginUrl(); }}
              >
                Jetzt kostenlos registrieren
              </Button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function LayoutDashboardIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="7" height="9" x="3" y="3" rx="1" /><rect width="7" height="5" x="14" y="3" rx="1" /><rect width="7" height="9" x="14" y="12" rx="1" /><rect width="7" height="5" x="3" y="16" rx="1" />
    </svg>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
  color,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  color: "primary" | "secondary" | "accent";
}) {
  const colorMap = {
    primary: "bg-primary/10 text-primary",
    secondary: "bg-secondary text-secondary-foreground",
    accent: "bg-accent text-accent-foreground",
  };

  return (
    <div className="group p-6 rounded-xl border border-border/50 bg-card card-hover">
      <div className={`w-12 h-12 rounded-lg ${colorMap[color]} flex items-center justify-center mb-4`}>
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-lg font-serif font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
