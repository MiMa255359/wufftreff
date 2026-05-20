import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Bell, Plus, Trash2, ArrowLeft, Clock, Pill } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "wouter";

export default function MedicationReminders() {
  const { isAuthenticated } = useAuth();
  const [addOpen, setAddOpen] = useState(false);
  const [selectedPetId, setSelectedPetId] = useState<string>("");

  const petsQuery = trpc.pets.list.useQuery(undefined, { enabled: isAuthenticated });
  const remindersQuery = trpc.medicationReminders.list.useQuery(undefined, { enabled: isAuthenticated });
  const utils = trpc.useUtils();

  const createReminder = trpc.medicationReminders.create.useMutation({
    onSuccess: () => {
      utils.medicationReminders.list.invalidate();
      setAddOpen(false);
      toast.success("Erinnerung erstellt!");
    },
    onError: () => toast.error("Fehler beim Erstellen"),
  });

  const updateReminder = trpc.medicationReminders.update.useMutation({
    onSuccess: () => {
      utils.medicationReminders.list.invalidate();
      toast.success("Erinnerung aktualisiert");
    },
  });

  const deleteReminder = trpc.medicationReminders.delete.useMutation({
    onSuccess: () => {
      utils.medicationReminders.list.invalidate();
      toast.success("Erinnerung gelöscht");
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="container py-12 text-center">
        <Bell className="w-16 h-16 mx-auto text-primary/40 mb-4" />
        <h1 className="font-serif text-3xl text-primary mb-2">Medikamenten-Erinnerungen</h1>
        <p className="text-muted-foreground">Bitte melde dich an.</p>
      </div>
    );
  }

  const daysOfWeekLabels: Record<string, string> = {
    "mo": "Mo", "di": "Di", "mi": "Mi", "do": "Do", "fr": "Fr", "sa": "Sa", "so": "So",
    "taeglich": "Täglich",
  };

  return (
    <div className="container py-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div>
          <h1 className="font-serif text-3xl text-primary">Medikamenten-Erinnerungen</h1>
          <p className="text-sm text-muted-foreground">Vergiss nie wieder eine Medikamentengabe</p>
        </div>
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogTrigger asChild>
          <Button className="bg-primary text-primary-foreground mb-6"><Plus className="w-4 h-4 mr-1" /> Neue Erinnerung</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif">Medikamenten-Erinnerung erstellen</DialogTitle>
          </DialogHeader>
          <ReminderForm
            pets={petsQuery.data || []}
            onSubmit={(data) => createReminder.mutate(data)}
            isLoading={createReminder.isPending}
          />
        </DialogContent>
      </Dialog>

      {remindersQuery.data && remindersQuery.data.length === 0 ? (
        <div className="text-center py-16">
          <Pill className="w-16 h-16 mx-auto text-primary/30 mb-4" />
          <p className="text-muted-foreground">Keine Erinnerungen vorhanden. Erstelle eine, damit du keine Medikamentengabe vergisst.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {remindersQuery.data?.map((reminder: any) => (
            <Card key={reminder.id} className={reminder.active ? "" : "opacity-50"}>
              <CardContent className="p-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Bell className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Medikament #{reminder.medicationId}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" /> {reminder.reminderTime} Uhr
                        {reminder.daysOfWeek && <span className="ml-1">· {reminder.daysOfWeek}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={!!reminder.active}
                      onCheckedChange={(checked) => updateReminder.mutate({ id: reminder.id, active: checked ? 1 : 0 })}
                    />
                    <Button variant="ghost" size="icon" onClick={() => deleteReminder.mutate({ id: reminder.id })}>
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function ReminderForm({ pets, onSubmit, isLoading }: {
  pets: any[];
  onSubmit: (data: any) => void;
  isLoading: boolean;
}) {
  const [petId, setPetId] = useState("");
  const [medicationId, setMedicationId] = useState("");
  const [reminderTime, setReminderTime] = useState("08:00");
  const [daysOfWeek, setDaysOfWeek] = useState("taeglich");

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      if (!petId || !medicationId) { toast.error("Bitte alle Pflichtfelder ausfüllen"); return; }
      onSubmit({ petId: Number(petId), medicationId: Number(medicationId), reminderTime, daysOfWeek });
    }} className="space-y-4">
      <div>
        <Label>Tier *</Label>
        <Select value={petId} onValueChange={setPetId}>
          <SelectTrigger><SelectValue placeholder="Tier wählen" /></SelectTrigger>
          <SelectContent>
            {pets.map((p: any) => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Medikament-ID *</Label>
        <Input type="number" value={medicationId} onChange={e => setMedicationId(e.target.value)} placeholder="ID des Medikaments" required />
        <p className="text-xs text-muted-foreground mt-1">Die ID findest du im Tierprofil unter Medikamente</p>
      </div>
      <div><Label>Uhrzeit *</Label><Input type="time" value={reminderTime} onChange={e => setReminderTime(e.target.value)} required /></div>
      <div>
        <Label>Häufigkeit</Label>
        <Select value={daysOfWeek} onValueChange={setDaysOfWeek}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="taeglich">Täglich</SelectItem>
            <SelectItem value="mo,mi,fr">Mo, Mi, Fr</SelectItem>
            <SelectItem value="mo,di,mi,do,fr">Werktags</SelectItem>
            <SelectItem value="sa,so">Wochenende</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={isLoading}>
        {isLoading ? "Wird erstellt..." : "Erinnerung erstellen"}
      </Button>
    </form>
  );
}
