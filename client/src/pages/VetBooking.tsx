import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Plus, Trash2, ArrowLeft, Clock, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "wouter";

export default function VetBooking() {
  const { isAuthenticated } = useAuth();
  const [addOpen, setAddOpen] = useState(false);

  const requestsQuery = trpc.vetAppointments.list.useQuery(undefined, { enabled: isAuthenticated });
  const petsQuery = trpc.pets.list.useQuery(undefined, { enabled: isAuthenticated });
  const vetsQuery = trpc.vets.list.useQuery(undefined, { enabled: isAuthenticated });
  const utils = trpc.useUtils();

  const createRequest = trpc.vetAppointments.create.useMutation({
    onSuccess: () => {
      utils.vetAppointments.list.invalidate();
      setAddOpen(false);
      toast.success("Terminanfrage erstellt!");
    },
    onError: () => toast.error("Fehler beim Erstellen"),
  });

  const deleteRequest = trpc.vetAppointments.delete.useMutation({
    onSuccess: () => {
      utils.vetAppointments.list.invalidate();
      toast.success("Anfrage gelöscht");
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="container py-12 text-center">
        <Calendar className="w-16 h-16 mx-auto text-primary/40 mb-4" />
        <h1 className="font-serif text-3xl text-primary mb-2">Terminbuchung</h1>
        <p className="text-muted-foreground">Bitte melde dich an.</p>
      </div>
    );
  }

  const urgencyColors: Record<string, string> = {
    normal: "bg-green-100 text-green-700",
    dringend: "bg-yellow-100 text-yellow-700",
    notfall: "bg-red-100 text-red-700",
  };

  const statusLabels: Record<string, string> = {
    angefragt: "Angefragt",
    bestaetigt: "Bestätigt",
    abgelehnt: "Abgelehnt",
    abgesagt: "Abgesagt",
  };

  return (
    <div className="container py-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div>
          <h1 className="font-serif text-3xl text-primary">Terminbuchung</h1>
          <p className="text-sm text-muted-foreground">Terminanfragen an deinen Tierarzt senden</p>
        </div>
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogTrigger asChild>
          <Button className="bg-primary text-primary-foreground mb-6"><Plus className="w-4 h-4 mr-1" /> Neue Terminanfrage</Button>
        </DialogTrigger>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif">Terminanfrage erstellen</DialogTitle>
          </DialogHeader>
          <BookingForm
            pets={petsQuery.data || []}
            vets={vetsQuery.data || []}
            onSubmit={(data) => createRequest.mutate(data)}
            isLoading={createRequest.isPending}
          />
        </DialogContent>
      </Dialog>

      {requestsQuery.data && requestsQuery.data.length === 0 ? (
        <div className="text-center py-16">
          <Calendar className="w-16 h-16 mx-auto text-primary/30 mb-4" />
          <p className="text-muted-foreground">Keine Terminanfragen vorhanden.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {requestsQuery.data?.map((req: any) => (
            <Card key={req.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${urgencyColors[req.urgency] || ""}`}>
                        {req.urgency === "notfall" && <AlertTriangle className="w-3 h-3 inline mr-1" />}
                        {req.urgency}
                      </span>
                      <span className="px-2 py-0.5 rounded text-xs bg-accent">{statusLabels[req.status] || req.status}</span>
                    </div>
                    <p className="font-medium text-sm">{req.reason}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(req.preferredDate).toLocaleDateString("de-DE")}</span>
                      {req.preferredTime && <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {req.preferredTime}</span>}
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => deleteRequest.mutate({ id: req.id })}>
                    <Trash2 className="w-4 h-4 text-red-400" />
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

function BookingForm({ pets, vets, onSubmit, isLoading }: {
  pets: any[];
  vets: any[];
  onSubmit: (data: any) => void;
  isLoading: boolean;
}) {
  const [vetId, setVetId] = useState("");
  const [petId, setPetId] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [alternativeDate, setAlternativeDate] = useState("");
  const [reason, setReason] = useState("");
  const [urgency, setUrgency] = useState<"normal" | "dringend" | "notfall">("normal");

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      if (!vetId || !petId || !preferredDate || !reason) return;
      onSubmit({
        vetId: Number(vetId),
        petId: Number(petId),
        preferredDate,
        preferredTime: preferredTime || undefined,
        alternativeDate: alternativeDate || undefined,
        reason,
        urgency,
      });
    }} className="space-y-4">
      <div>
        <Label>Tierarzt *</Label>
        <Select value={vetId} onValueChange={setVetId}>
          <SelectTrigger><SelectValue placeholder="Tierarzt wählen" /></SelectTrigger>
          <SelectContent>
            {vets.map((v: any) => <SelectItem key={v.id} value={String(v.id)}>{v.name} {v.clinic ? `(${v.clinic})` : ""}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Tier *</Label>
        <Select value={petId} onValueChange={setPetId}>
          <SelectTrigger><SelectValue placeholder="Tier wählen" /></SelectTrigger>
          <SelectContent>
            {pets.map((p: any) => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div><Label>Wunschdatum *</Label><Input type="date" value={preferredDate} onChange={e => setPreferredDate(e.target.value)} required /></div>
      <div><Label>Wunschzeit</Label><Input type="time" value={preferredTime} onChange={e => setPreferredTime(e.target.value)} /></div>
      <div><Label>Alternativdatum</Label><Input type="date" value={alternativeDate} onChange={e => setAlternativeDate(e.target.value)} /></div>
      <div><Label>Grund *</Label><Textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="z.B. Jährliche Impfung, Zahnkontrolle..." required /></div>
      <div>
        <Label>Dringlichkeit</Label>
        <Select value={urgency} onValueChange={(v) => setUrgency(v as any)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="normal">Normal</SelectItem>
            <SelectItem value="dringend">Dringend</SelectItem>
            <SelectItem value="notfall">Notfall</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={isLoading}>
        {isLoading ? "Wird gesendet..." : "Terminanfrage senden"}
      </Button>
    </form>
  );
}
