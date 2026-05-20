import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Activity, Plus, Trash2, Clock, MapPin } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

const typeLabels: Record<string, string> = {
  spaziergang: "Spaziergang",
  training: "Training",
  spielen: "Spielen",
  schwimmen: "Schwimmen",
  tierarzt: "Tierarzt",
  sonstiges: "Sonstiges",
};

const typeEmoji: Record<string, string> = {
  spaziergang: "🚶",
  training: "🏋️",
  spielen: "🎾",
  schwimmen: "🏊",
  tierarzt: "🏥",
  sonstiges: "📝",
};

export default function Activities() {
  const { isAuthenticated, loading } = useAuth();
  const [selectedPetId, setSelectedPetId] = useState<string>("");
  const [addOpen, setAddOpen] = useState(false);

  const petsQuery = trpc.pets.list.useQuery(undefined, { enabled: isAuthenticated });
  const pets = petsQuery.data || [];
  const petId = selectedPetId ? Number(selectedPetId) : (pets[0]?.id || 0);

  const activitiesQuery = trpc.activities.listByPet.useQuery({ petId }, { enabled: isAuthenticated && petId > 0 });
  const utils = trpc.useUtils();

  const createActivity = trpc.activities.create.useMutation({
    onSuccess: () => {
      utils.activities.listByPet.invalidate({ petId });
      setAddOpen(false);
      toast.success("Aktivität eingetragen!");
    },
  });

  const deleteActivity = trpc.activities.delete.useMutation({
    onSuccess: () => {
      utils.activities.listByPet.invalidate({ petId });
      toast.success("Eintrag gelöscht");
    },
  });

  if (loading) return <div className="container py-12 text-center text-muted-foreground">Laden...</div>;
  if (!isAuthenticated) {
    return (
      <div className="container py-16 text-center">
        <Activity className="w-12 h-12 mx-auto text-primary/50 mb-4" />
        <h2 className="font-serif text-2xl mb-2">Aktivitätstracker</h2>
        <p className="text-muted-foreground mb-6">Melde dich an, um Aktivitäten zu dokumentieren.</p>
        <Button asChild className="bg-primary text-primary-foreground">
          <a href={getLoginUrl()}>Anmelden</a>
        </Button>
      </div>
    );
  }

  const activityList = activitiesQuery.data || [];

  return (
    <div className="container py-8 md:py-12">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-serif font-semibold">Aktivitätstracker</h1>
          <p className="text-muted-foreground mt-1">Spaziergänge, Training und mehr dokumentieren</p>
        </div>
        <div className="flex items-center gap-3">
          {pets.length > 1 && (
            <Select value={selectedPetId || String(pets[0]?.id || "")} onValueChange={setSelectedPetId}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Tier wählen" /></SelectTrigger>
              <SelectContent>
                {pets.map(p => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground" size="sm">
                <Plus className="w-4 h-4 mr-1" /> Aktivität
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader><DialogTitle className="font-serif">Aktivität eintragen</DialogTitle></DialogHeader>
              <CreateActivityForm
                onSubmit={(data) => createActivity.mutate({ ...data, petId })}
                isLoading={createActivity.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {pets.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center text-muted-foreground">
            <p>Lege zuerst ein Haustier an.</p>
          </CardContent>
        </Card>
      ) : activityList.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center text-muted-foreground">
            <Activity className="w-8 h-8 mx-auto mb-2 text-primary/30" />
            <p className="text-sm">Noch keine Aktivitäten eingetragen.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {activityList.map(act => (
            <Card key={act.id} className="border-border/50">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <span className="text-xl">{typeEmoji[act.type || "sonstiges"]}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm">{act.title || typeLabels[act.type || "sonstiges"]}</p>
                        <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                          {typeLabels[act.type || "sonstiges"]}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span>{new Date(act.activityDate).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" })}</span>
                        {act.duration && (
                          <span className="flex items-center gap-0.5">
                            <Clock className="w-3 h-3" /> {act.duration} Min.
                          </span>
                        )}
                        {act.distance && (
                          <span className="flex items-center gap-0.5">
                            <MapPin className="w-3 h-3" /> {act.distance}
                          </span>
                        )}
                      </div>
                      {act.notes && <p className="text-xs text-muted-foreground mt-1">{act.notes}</p>}
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => deleteActivity.mutate({ id: act.id })}>
                    <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function CreateActivityForm({ onSubmit, isLoading }: { onSubmit: (data: any) => void; isLoading: boolean }) {
  const [type, setType] = useState<string>("spaziergang");
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState("");
  const [distance, setDistance] = useState("");
  const [activityDate, setActivityDate] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          type: type as any,
          title: title || undefined,
          duration: duration ? Number(duration) : undefined,
          distance: distance || undefined,
          activityDate,
          notes: notes || undefined,
        });
      }}
      className="space-y-3"
    >
      <div>
        <Label>Art der Aktivität</Label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="spaziergang">🚶 Spaziergang</SelectItem>
            <SelectItem value="training">🏋️ Training</SelectItem>
            <SelectItem value="spielen">🎾 Spielen</SelectItem>
            <SelectItem value="schwimmen">🏊 Schwimmen</SelectItem>
            <SelectItem value="tierarzt">🏥 Tierarzt</SelectItem>
            <SelectItem value="sonstiges">📝 Sonstiges</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div><Label>Titel (optional)</Label><Input value={title} onChange={e => setTitle(e.target.value)} placeholder="z.B. Waldspaziergang" /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Dauer (Min.)</Label><Input type="number" value={duration} onChange={e => setDuration(e.target.value)} placeholder="z.B. 45" /></div>
        <div><Label>Distanz</Label><Input value={distance} onChange={e => setDistance(e.target.value)} placeholder="z.B. 3.5 km" /></div>
      </div>
      <div><Label>Datum *</Label><Input type="date" value={activityDate} onChange={e => setActivityDate(e.target.value)} required /></div>
      <div><Label>Notizen</Label><Textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} placeholder="Besonderheiten..." /></div>
      <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={isLoading}>
        {isLoading ? "Speichern..." : "Aktivität speichern"}
      </Button>
    </form>
  );
}
