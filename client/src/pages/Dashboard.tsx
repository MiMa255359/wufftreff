import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { Plus, PawPrint, Calendar, AlertCircle, Dog, Cat, Rabbit, Bird, CalendarDays, Shield, Phone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const speciesOptions = [
  { value: "Hund", label: "Hund", icon: "🐕" },
  { value: "Katze", label: "Katze", icon: "🐈" },
  { value: "Pferd", label: "Pferd", icon: "🐴" },
  { value: "Kaninchen", label: "Kaninchen", icon: "🐇" },
  { value: "Hamster", label: "Hamster", icon: "🐹" },
  { value: "Vogel", label: "Vogel", icon: "🐦" },
  { value: "Reptil", label: "Reptil", icon: "🦎" },
  { value: "Fisch", label: "Fisch", icon: "🐟" },
  { value: "Sonstiges", label: "Sonstiges", icon: "🐾" },
];

export default function Dashboard() {
  const { user, isAuthenticated, loading } = useAuth();
  const [addPetOpen, setAddPetOpen] = useState(false);

  const petsQuery = trpc.pets.list.useQuery(undefined, { enabled: isAuthenticated });
  const upcomingQuery = trpc.vaccinations.upcoming.useQuery(undefined, { enabled: isAuthenticated });
  const appointmentsQuery = trpc.appointments.upcoming.useQuery({ daysAhead: 14 }, { enabled: isAuthenticated });
  const overdueQuery = trpc.appointments.overdue.useQuery(undefined, { enabled: isAuthenticated });
  const utils = trpc.useUtils();

  const createPet = trpc.pets.create.useMutation({
    onSuccess: () => {
      utils.pets.list.invalidate();
      setAddPetOpen(false);
      toast.success("Haustier erfolgreich hinzugefügt!");
    },
    onError: () => toast.error("Fehler beim Hinzufügen"),
  });

  if (loading) {
    return (
      <div className="container py-12">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 bg-muted rounded" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-48 bg-muted rounded-xl" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container py-20 text-center">
        <PawPrint className="w-16 h-16 text-primary/40 mx-auto mb-6" />
        <h2 className="text-2xl font-serif font-semibold mb-4">Anmeldung erforderlich</h2>
        <p className="text-muted-foreground mb-6">Melde dich an, um deine Haustiere zu verwalten.</p>
        <Button onClick={() => { window.location.href = getLoginUrl(); }} className="bg-primary text-primary-foreground">
          Jetzt anmelden
        </Button>
      </div>
    );
  }

  const pets = petsQuery.data || [];
  const upcoming = upcomingQuery.data || [];
  const upcomingAppointments = appointmentsQuery.data || [];
  const overdueAppointments = overdueQuery.data || [];

  return (
    <div className="container py-8 md:py-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-serif font-semibold">
            Hallo, {user?.name || "Tierfreund"}
          </h1>
          <p className="text-muted-foreground mt-1">Hier ist die Übersicht deiner Haustiere</p>
        </div>
        <Dialog open={addPetOpen} onOpenChange={setAddPetOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-2" />
              Haustier hinzufügen
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif">Neues Haustier anlegen</DialogTitle>
            </DialogHeader>
            <AddPetForm
              onSubmit={(data) => createPet.mutate(data)}
              isLoading={createPet.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Alerts Section */}
      {(upcoming.length > 0 || overdueAppointments.length > 0 || upcomingAppointments.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {/* Overdue Appointments */}
          {overdueAppointments.length > 0 && (
            <Card className="border-destructive/30 bg-destructive/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-sans font-medium flex items-center gap-2 text-destructive">
                  <AlertCircle className="w-4 h-4" />
                  Überfällige Termine ({overdueAppointments.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {overdueAppointments.slice(0, 3).map((a) => (
                    <div key={a.id} className="flex items-center justify-between text-sm">
                      <span className="text-foreground">{a.title}</span>
                      <span className="text-muted-foreground text-xs">
                        {new Date(a.appointmentDate).toLocaleDateString("de-DE")}
                      </span>
                    </div>
                  ))}
                </div>
                <Link href="/appointments">
                  <span className="text-xs text-destructive mt-2 inline-block hover:underline">Alle anzeigen &rarr;</span>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Upcoming Appointments */}
          {upcomingAppointments.length > 0 && (
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-sans font-medium flex items-center gap-2 text-primary">
                  <CalendarDays className="w-4 h-4" />
                  Nächste Termine
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {upcomingAppointments.slice(0, 4).map((a) => (
                    <div key={a.id} className="flex items-center justify-between text-sm">
                      <span className="text-foreground">{a.title}</span>
                      <span className="text-muted-foreground text-xs">
                        {new Date(a.appointmentDate).toLocaleDateString("de-DE")}
                      </span>
                    </div>
                  ))}
                </div>
                <Link href="/appointments">
                  <span className="text-xs text-primary mt-2 inline-block hover:underline">Alle Termine &rarr;</span>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Upcoming Vaccinations */}
          {upcoming.length > 0 && (
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-sans font-medium flex items-center gap-2 text-primary">
                  <Calendar className="w-4 h-4" />
                  Anstehende Impftermine
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {upcoming.slice(0, 5).map((v) => (
                    <div key={v.id} className="flex items-center justify-between text-sm">
                      <span className="text-foreground">{v.vaccineName}</span>
                      <span className="text-muted-foreground">
                        {v.nextDueDate ? new Date(v.nextDueDate).toLocaleDateString("de-DE") : "—"}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Emergency Quick Access */}
      <Card className="mb-8 border-destructive/20 bg-destructive/5">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-destructive" />
            <div>
              <p className="font-medium text-sm">Notfall?</p>
              <p className="text-xs text-muted-foreground">Giftnotruf: 030 / 19240 | Deine Notfallkontakte jederzeit griffbereit</p>
            </div>
          </div>
          <Link href="/emergency">
            <Button variant="outline" size="sm" className="border-destructive/30 text-destructive hover:bg-destructive/10">
              Notfallkontakte
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* Pets Grid */}
      {pets.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <PawPrint className="w-10 h-10 text-primary/50" />
          </div>
          <h3 className="text-xl font-serif font-semibold mb-2">Noch keine Haustiere</h3>
          <p className="text-muted-foreground mb-6">Füge dein erstes Haustier hinzu, um loszulegen.</p>
          <Button onClick={() => setAddPetOpen(true)} className="bg-primary text-primary-foreground">
            <Plus className="w-4 h-4 mr-2" />
            Haustier hinzufügen
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pets.map((pet) => (
            <Link key={pet.id} href={`/pets/${pet.id}`}>
              <Card className="card-hover cursor-pointer h-full">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    {/* Pet Photo or Placeholder */}
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {pet.photoUrl ? (
                        <img src={pet.photoUrl} alt={pet.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-2xl">
                          {speciesOptions.find(s => s.value === pet.species)?.icon || "🐾"}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-serif font-semibold text-lg truncate">{pet.name}</h3>
                      <p className="text-sm text-muted-foreground">{pet.species}</p>
                      {pet.breed && <p className="text-xs text-muted-foreground mt-0.5">{pet.breed}</p>}
                      {pet.dateOfBirth && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Geb. {new Date(pet.dateOfBirth).toLocaleDateString("de-DE")}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function AddPetForm({
  onSubmit,
  isLoading,
}: {
  onSubmit: (data: { name: string; species: string; breed?: string; gender?: "male" | "female" | "unknown"; dateOfBirth?: string }) => void;
  isLoading: boolean;
}) {
  const [name, setName] = useState("");
  const [species, setSpecies] = useState("");
  const [breed, setBreed] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "unknown">("unknown");
  const [dateOfBirth, setDateOfBirth] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !species) return;
    onSubmit({
      name,
      species,
      breed: breed || undefined,
      gender,
      dateOfBirth: dateOfBirth || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Name *</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="z.B. Benny" required />
      </div>
      <div>
        <Label htmlFor="species">Tierart *</Label>
        <Select value={species} onValueChange={setSpecies}>
          <SelectTrigger>
            <SelectValue placeholder="Tierart wählen" />
          </SelectTrigger>
          <SelectContent>
            {speciesOptions.map(opt => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.icon} {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="breed">Rasse</Label>
        <Input id="breed" value={breed} onChange={(e) => setBreed(e.target.value)} placeholder="z.B. Yorkshire Terrier" />
      </div>
      <div>
        <Label htmlFor="gender">Geschlecht</Label>
        <Select value={gender} onValueChange={(v) => setGender(v as "male" | "female" | "unknown")}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="male">Männlich</SelectItem>
            <SelectItem value="female">Weiblich</SelectItem>
            <SelectItem value="unknown">Unbekannt</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="dob">Geburtsdatum</Label>
        <Input id="dob" type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} />
      </div>
      <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={isLoading || !name || !species}>
        {isLoading ? "Wird gespeichert..." : "Haustier anlegen"}
      </Button>
    </form>
  );
}
