import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarDays, Plus, Clock, MapPin, AlertTriangle, CheckCircle2, Trash2, Bell } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

const categoryLabels: Record<string, string> = {
  tierarzt: "Tierarzt",
  impfung: "Impfung",
  fellpflege: "Fellpflege",
  training: "Training",
  sonstiges: "Sonstiges",
};

const categoryColors: Record<string, string> = {
  tierarzt: "bg-blue-100 text-blue-700",
  impfung: "bg-green-100 text-green-700",
  fellpflege: "bg-pink-100 text-pink-700",
  training: "bg-amber-100 text-amber-700",
  sonstiges: "bg-slate-100 text-slate-700",
};

export default function Appointments() {
  const { isAuthenticated, loading } = useAuth();
  const [createOpen, setCreateOpen] = useState(false);

  const petsQuery = trpc.pets.list.useQuery(undefined, { enabled: isAuthenticated });
  const upcomingQuery = trpc.appointments.upcoming.useQuery({ daysAhead: 90 }, { enabled: isAuthenticated });
  const overdueQuery = trpc.appointments.overdue.useQuery(undefined, { enabled: isAuthenticated });
  const allQuery = trpc.appointments.list.useQuery(undefined, { enabled: isAuthenticated });
  const utils = trpc.useUtils();

  const createAppointment = trpc.appointments.create.useMutation({
    onSuccess: () => {
      utils.appointments.upcoming.invalidate();
      utils.appointments.overdue.invalidate();
      utils.appointments.list.invalidate();
      setCreateOpen(false);
      toast.success("Termin angelegt!");
    },
    onError: () => toast.error("Fehler beim Anlegen"),
  });

  const completeAppointment = trpc.appointments.complete.useMutation({
    onSuccess: () => {
      utils.appointments.upcoming.invalidate();
      utils.appointments.overdue.invalidate();
      utils.appointments.list.invalidate();
      toast.success("Termin als erledigt markiert");
    },
  });

  const deleteAppointment = trpc.appointments.delete.useMutation({
    onSuccess: () => {
      utils.appointments.upcoming.invalidate();
      utils.appointments.overdue.invalidate();
      utils.appointments.list.invalidate();
      toast.success("Termin gelöscht");
    },
  });

  if (loading) return <div className="container py-12 text-center text-muted-foreground">Laden...</div>;
  if (!isAuthenticated) {
    return (
      <div className="container py-16 text-center">
        <CalendarDays className="w-12 h-12 mx-auto text-primary/50 mb-4" />
        <h2 className="font-serif text-2xl mb-2">Terminverwaltung</h2>
        <p className="text-muted-foreground mb-6">Melde dich an, um deine Termine zu verwalten.</p>
        <Button asChild className="bg-primary text-primary-foreground">
          <a href={getLoginUrl()}>Anmelden</a>
        </Button>
      </div>
    );
  }

  const pets = petsQuery.data || [];
  const upcoming = upcomingQuery.data || [];
  const overdue = overdueQuery.data || [];
  const all = allQuery.data || [];

  const completedAppointments = all.filter(a => a.completed === 1);

  return (
    <div className="container py-8 md:py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-serif font-semibold">Termine</h1>
          <p className="text-muted-foreground mt-1">Verwalte alle Termine für deine Haustiere</p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground" disabled={pets.length === 0}>
              <Plus className="w-4 h-4 mr-2" /> Neuer Termin
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif">Neuen Termin anlegen</DialogTitle>
            </DialogHeader>
            <CreateAppointmentForm
              pets={pets}
              onSubmit={(data) => createAppointment.mutate(data)}
              isLoading={createAppointment.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      {pets.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center text-muted-foreground">
            <p>Lege zuerst ein Haustier an, um Termine zu verwalten.</p>
          </CardContent>
        </Card>
      )}

      {pets.length > 0 && (
        <Tabs defaultValue="upcoming" className="space-y-6">
          <TabsList className="bg-muted/50">
            <TabsTrigger value="upcoming" className="gap-2">
              <Clock className="w-4 h-4" />
              Anstehend ({upcoming.length})
            </TabsTrigger>
            <TabsTrigger value="overdue" className="gap-2">
              <AlertTriangle className="w-4 h-4" />
              Überfällig ({overdue.length})
            </TabsTrigger>
            <TabsTrigger value="completed" className="gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Erledigt
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming">
            {upcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">Keine anstehenden Termine in den nächsten 90 Tagen.</p>
            ) : (
              <div className="space-y-3">
                {upcoming.map(apt => (
                  <AppointmentCard
                    key={apt.id}
                    appointment={apt}
                    pets={pets}
                    onComplete={() => completeAppointment.mutate({ id: apt.id })}
                    onDelete={() => deleteAppointment.mutate({ id: apt.id })}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="overdue">
            {overdue.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">Keine überfälligen Termine.</p>
            ) : (
              <div className="space-y-3">
                {overdue.map(apt => (
                  <AppointmentCard
                    key={apt.id}
                    appointment={apt}
                    pets={pets}
                    onComplete={() => completeAppointment.mutate({ id: apt.id })}
                    onDelete={() => deleteAppointment.mutate({ id: apt.id })}
                    isOverdue
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed">
            {completedAppointments.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">Noch keine erledigten Termine.</p>
            ) : (
              <div className="space-y-3">
                {completedAppointments.slice(0, 20).map(apt => (
                  <AppointmentCard
                    key={apt.id}
                    appointment={apt}
                    pets={pets}
                    onDelete={() => deleteAppointment.mutate({ id: apt.id })}
                    isCompleted
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

function AppointmentCard({
  appointment,
  pets,
  onComplete,
  onDelete,
  isOverdue,
  isCompleted,
}: {
  appointment: any;
  pets: any[];
  onComplete?: () => void;
  onDelete: () => void;
  isOverdue?: boolean;
  isCompleted?: boolean;
}) {
  const pet = pets.find(p => p.id === appointment.petId);
  const daysUntil = Math.ceil((new Date(appointment.appointmentDate).getTime() - Date.now()) / 86400000);
  const category = appointment.category || "sonstiges";

  return (
    <Card className={`border-border/50 ${isOverdue ? "border-destructive/30 bg-destructive/5" : ""}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryColors[category]}`}>
                {categoryLabels[category]}
              </span>
              {pet && <span className="text-xs text-muted-foreground">· {pet.name}</span>}
              {!isCompleted && appointment.reminderDaysBefore > 0 && (
                <span className="text-xs text-primary flex items-center gap-0.5">
                  <Bell className="w-3 h-3" /> {appointment.reminderDaysBefore}d vorher
                </span>
              )}
            </div>
            <p className="font-medium text-sm">{appointment.title}</p>
            {appointment.description && (
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{appointment.description}</p>
            )}
            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <CalendarDays className="w-3 h-3" />
                {new Date(appointment.appointmentDate).toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
              </span>
              {appointment.appointmentTime && (
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {appointment.appointmentTime} Uhr
                </span>
              )}
              {appointment.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {appointment.location}
                </span>
              )}
            </div>
            {!isCompleted && !isOverdue && daysUntil <= 7 && daysUntil >= 0 && (
              <p className="text-xs text-primary font-medium mt-1">
                {daysUntil === 0 ? "Heute!" : daysUntil === 1 ? "Morgen" : `In ${daysUntil} Tagen`}
              </p>
            )}
            {isOverdue && (
              <p className="text-xs text-destructive font-medium mt-1">
                Überfällig seit {Math.abs(daysUntil)} {Math.abs(daysUntil) === 1 ? "Tag" : "Tagen"}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1">
            {onComplete && !isCompleted && (
              <Button variant="ghost" size="sm" onClick={onComplete} title="Als erledigt markieren">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={onDelete}>
              <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CreateAppointmentForm({
  pets,
  onSubmit,
  isLoading,
}: {
  pets: any[];
  onSubmit: (data: any) => void;
  isLoading: boolean;
}) {
  const [petId, setPetId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [category, setCategory] = useState<string>("sonstiges");
  const [location, setLocation] = useState("");
  const [reminderDaysBefore, setReminderDaysBefore] = useState("3");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          petId: Number(petId),
          title,
          description: description || undefined,
          appointmentDate,
          appointmentTime: appointmentTime || undefined,
          category: category as any,
          location: location || undefined,
          reminderDaysBefore: Number(reminderDaysBefore),
        });
      }}
      className="space-y-3"
    >
      <div>
        <Label>Haustier *</Label>
        <Select value={petId} onValueChange={setPetId}>
          <SelectTrigger><SelectValue placeholder="Tier auswählen" /></SelectTrigger>
          <SelectContent>
            {pets.map(p => <SelectItem key={p.id} value={String(p.id)}>{p.name} ({p.species})</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Titel *</Label>
        <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="z.B. Impftermin Tollwut" required />
      </div>
      <div>
        <Label>Kategorie</Label>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="tierarzt">Tierarzt</SelectItem>
            <SelectItem value="impfung">Impfung</SelectItem>
            <SelectItem value="fellpflege">Fellpflege</SelectItem>
            <SelectItem value="training">Training</SelectItem>
            <SelectItem value="sonstiges">Sonstiges</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Datum *</Label><Input type="date" value={appointmentDate} onChange={e => setAppointmentDate(e.target.value)} required /></div>
        <div><Label>Uhrzeit</Label><Input type="time" value={appointmentTime} onChange={e => setAppointmentTime(e.target.value)} /></div>
      </div>
      <div><Label>Ort</Label><Input value={location} onChange={e => setLocation(e.target.value)} placeholder="z.B. Tierarztpraxis Dr. Müller" /></div>
      <div>
        <Label>Erinnerung (Tage vorher)</Label>
        <Select value={reminderDaysBefore} onValueChange={setReminderDaysBefore}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="0">Keine Erinnerung</SelectItem>
            <SelectItem value="1">1 Tag vorher</SelectItem>
            <SelectItem value="3">3 Tage vorher</SelectItem>
            <SelectItem value="7">1 Woche vorher</SelectItem>
            <SelectItem value="14">2 Wochen vorher</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div><Label>Beschreibung</Label><Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Optionale Details..." rows={2} /></div>
      <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={isLoading || !petId || !title || !appointmentDate}>
        {isLoading ? "Speichern..." : "Termin anlegen"}
      </Button>
    </form>
  );
}
