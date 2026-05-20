import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Phone, Plus, Trash2, AlertTriangle, Clock, MapPin } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

const typeLabels: Record<string, string> = {
  tierarzt_notdienst: "Tierärztlicher Notdienst",
  tierklinik: "Tierklinik",
  giftnotruf: "Giftnotruf",
  tierrettung: "Tierrettung",
  sonstige: "Sonstige",
};

const typeColors: Record<string, string> = {
  tierarzt_notdienst: "bg-red-100 text-red-700",
  tierklinik: "bg-blue-100 text-blue-700",
  giftnotruf: "bg-amber-100 text-amber-700",
  tierrettung: "bg-green-100 text-green-700",
  sonstige: "bg-slate-100 text-slate-700",
};

export default function Emergency() {
  const { isAuthenticated, loading } = useAuth();
  const [addOpen, setAddOpen] = useState(false);

  const contactsQuery = trpc.emergencyContacts.list.useQuery(undefined, { enabled: isAuthenticated });
  const utils = trpc.useUtils();

  const createContact = trpc.emergencyContacts.create.useMutation({
    onSuccess: () => {
      utils.emergencyContacts.list.invalidate();
      setAddOpen(false);
      toast.success("Notfallkontakt gespeichert!");
    },
    onError: () => toast.error("Fehler beim Speichern"),
  });

  const deleteContact = trpc.emergencyContacts.delete.useMutation({
    onSuccess: () => {
      utils.emergencyContacts.list.invalidate();
      toast.success("Kontakt gelöscht");
    },
  });

  if (loading) return <div className="container py-12 text-center text-muted-foreground">Laden...</div>;
  if (!isAuthenticated) {
    return (
      <div className="container py-16 text-center">
        <Phone className="w-12 h-12 mx-auto text-primary/50 mb-4" />
        <h2 className="font-serif text-2xl mb-2">Notfallkontakte</h2>
        <p className="text-muted-foreground mb-6">Melde dich an, um Notfallkontakte zu speichern.</p>
        <Button asChild className="bg-primary text-primary-foreground">
          <a href={getLoginUrl()}>Anmelden</a>
        </Button>
      </div>
    );
  }

  const contacts = contactsQuery.data || [];

  return (
    <div className="container py-8 md:py-12">
      {/* Emergency Banner */}
      <Card className="border-destructive/30 bg-destructive/5 mb-8">
        <CardContent className="p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 shrink-0" />
          <div>
            <p className="font-medium text-sm">Im Notfall sofort handeln!</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Bei Vergiftungsverdacht oder akuter Lebensgefahr sofort den Tierarzt-Notdienst oder die nächste Tierklinik kontaktieren. 
              Deutschlandweiter Giftnotruf: <strong>030 / 19240</strong>
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-serif font-semibold">Notfallkontakte</h1>
          <p className="text-muted-foreground mt-1">Wichtige Nummern für den Ernstfall</p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" /> Kontakt
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle className="font-serif">Notfallkontakt hinzufügen</DialogTitle></DialogHeader>
            <CreateContactForm onSubmit={(data) => createContact.mutate(data)} isLoading={createContact.isPending} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Pre-filled important numbers */}
      <div className="grid gap-3 md:grid-cols-2 mb-6">
        <Card className="border-amber-200 bg-amber-50/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-amber-100 text-amber-700">Giftnotruf</span>
              <Clock className="w-3 h-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">24h</span>
            </div>
            <p className="font-medium text-sm">Giftnotruf Berlin</p>
            <a href="tel:03019240" className="text-primary text-sm font-medium flex items-center gap-1 mt-1">
              <Phone className="w-3.5 h-3.5" /> 030 / 19240
            </a>
          </CardContent>
        </Card>
        <Card className="border-blue-200 bg-blue-50/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-blue-100 text-blue-700">Tierklinik</span>
              <Clock className="w-3 h-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">24h</span>
            </div>
            <p className="font-medium text-sm">TASSO Haustierregister (Vermisst)</p>
            <a href="tel:061909373000" className="text-primary text-sm font-medium flex items-center gap-1 mt-1">
              <Phone className="w-3.5 h-3.5" /> 06190 / 937 300 0
            </a>
          </CardContent>
        </Card>
      </div>

      {/* User's contacts */}
      {contacts.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center text-muted-foreground">
            <Phone className="w-8 h-8 mx-auto mb-2 text-primary/30" />
            <p className="text-sm">Füge deine lokalen Notfallkontakte hinzu (Tierarzt-Notdienst, Tierklinik etc.)</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {contacts.map(contact => (
            <Card key={contact.id} className="border-border/50">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[contact.type || "sonstige"]}`}>
                        {typeLabels[contact.type || "sonstige"]}
                      </span>
                      {contact.available24h === 1 && (
                        <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                          <Clock className="w-3 h-3" /> 24h
                        </span>
                      )}
                    </div>
                    <p className="font-medium text-sm">{contact.name}</p>
                    <a href={`tel:${contact.phone}`} className="text-primary text-sm flex items-center gap-1 mt-1">
                      <Phone className="w-3.5 h-3.5" /> {contact.phone}
                    </a>
                    {contact.address && (
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {contact.address}{contact.city ? `, ${contact.city}` : ""}
                      </p>
                    )}
                    {contact.notes && <p className="text-xs text-muted-foreground mt-1">{contact.notes}</p>}
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => { if (confirm("Kontakt löschen?")) deleteContact.mutate({ id: contact.id }); }}>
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

function CreateContactForm({ onSubmit, isLoading }: { onSubmit: (data: any) => void; isLoading: boolean }) {
  const [name, setName] = useState("");
  const [type, setType] = useState<string>("tierarzt_notdienst");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [available24h, setAvailable24h] = useState("0");
  const [notes, setNotes] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          name,
          type: type as any,
          phone,
          address: address || undefined,
          city: city || undefined,
          available24h: Number(available24h),
          notes: notes || undefined,
        });
      }}
      className="space-y-3"
    >
      <div><Label>Name *</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="z.B. Tierklinik Darmstadt" required /></div>
      <div>
        <Label>Art</Label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="tierarzt_notdienst">Tierärztlicher Notdienst</SelectItem>
            <SelectItem value="tierklinik">Tierklinik</SelectItem>
            <SelectItem value="giftnotruf">Giftnotruf</SelectItem>
            <SelectItem value="tierrettung">Tierrettung</SelectItem>
            <SelectItem value="sonstige">Sonstige</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div><Label>Telefon *</Label><Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="z.B. 06151 / 12345" required /></div>
      <div><Label>Adresse</Label><Input value={address} onChange={e => setAddress(e.target.value)} placeholder="Straße und Hausnummer" /></div>
      <div><Label>Stadt</Label><Input value={city} onChange={e => setCity(e.target.value)} placeholder="z.B. Darmstadt" /></div>
      <div>
        <Label>24h erreichbar?</Label>
        <Select value={available24h} onValueChange={setAvailable24h}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="1">Ja, rund um die Uhr</SelectItem>
            <SelectItem value="0">Nein / Unbekannt</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div><Label>Notizen</Label><Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="z.B. Öffnungszeiten, Anfahrt..." rows={2} /></div>
      <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={isLoading || !name || !phone}>
        {isLoading ? "Speichern..." : "Kontakt speichern"}
      </Button>
    </form>
  );
}
