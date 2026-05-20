import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, Plus, Trash2, Edit, Euro } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

const typeLabels: Record<string, string> = {
  krankenversicherung: "Tierkrankenversicherung",
  haftpflicht: "Haftpflichtversicherung",
  op_versicherung: "OP-Versicherung",
  sonstige: "Sonstige",
};

const typeColors: Record<string, string> = {
  krankenversicherung: "bg-emerald-100 text-emerald-700",
  haftpflicht: "bg-blue-100 text-blue-700",
  op_versicherung: "bg-purple-100 text-purple-700",
  sonstige: "bg-slate-100 text-slate-700",
};

export default function Insurances() {
  const { isAuthenticated, loading } = useAuth();
  const [createOpen, setCreateOpen] = useState(false);

  const petsQuery = trpc.pets.list.useQuery(undefined, { enabled: isAuthenticated });
  const insurancesQuery = trpc.insurances.listAll.useQuery(undefined, { enabled: isAuthenticated });
  const utils = trpc.useUtils();

  const createInsurance = trpc.insurances.create.useMutation({
    onSuccess: () => {
      utils.insurances.listAll.invalidate();
      setCreateOpen(false);
      toast.success("Versicherung hinzugefügt!");
    },
    onError: () => toast.error("Fehler beim Speichern"),
  });

  const deleteInsurance = trpc.insurances.delete.useMutation({
    onSuccess: () => {
      utils.insurances.listAll.invalidate();
      toast.success("Versicherung gelöscht");
    },
  });

  if (loading) return <div className="container py-12 text-center text-muted-foreground">Laden...</div>;
  if (!isAuthenticated) {
    return (
      <div className="container py-16 text-center">
        <Shield className="w-12 h-12 mx-auto text-primary/50 mb-4" />
        <h2 className="font-serif text-2xl mb-2">Versicherungen</h2>
        <p className="text-muted-foreground mb-6">Melde dich an, um deine Tierversicherungen zu verwalten.</p>
        <Button asChild className="bg-primary text-primary-foreground">
          <a href={getLoginUrl()}>Anmelden</a>
        </Button>
      </div>
    );
  }

  const pets = petsQuery.data || [];
  const insurances = insurancesQuery.data || [];

  return (
    <div className="container py-8 md:py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-serif font-semibold">Versicherungen</h1>
          <p className="text-muted-foreground mt-1">Kranken- und Haftpflichtversicherungen deiner Haustiere</p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground" disabled={pets.length === 0}>
              <Plus className="w-4 h-4 mr-2" /> Versicherung
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-serif">Neue Versicherung hinzufügen</DialogTitle>
            </DialogHeader>
            <CreateInsuranceForm
              pets={pets}
              onSubmit={(data) => createInsurance.mutate(data)}
              isLoading={createInsurance.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      {pets.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center text-muted-foreground">
            <p>Lege zuerst ein Haustier an, um Versicherungen zu verwalten.</p>
          </CardContent>
        </Card>
      )}

      {insurances.length === 0 && pets.length > 0 && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <Shield className="w-10 h-10 mx-auto text-primary/30 mb-3" />
            <p className="text-muted-foreground">Noch keine Versicherungen hinterlegt.</p>
            <p className="text-xs text-muted-foreground mt-1">Füge Kranken- oder Haftpflichtversicherungen für deine Tiere hinzu.</p>
          </CardContent>
        </Card>
      )}

      {insurances.length > 0 && (
        <div className="space-y-4">
          {insurances.map(ins => {
            const pet = pets.find(p => p.id === ins.petId);
            return (
              <Card key={ins.id} className="border-border/50">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[ins.type]}`}>
                          {typeLabels[ins.type]}
                        </span>
                        {pet && <span className="text-xs text-muted-foreground">· {pet.name}</span>}
                      </div>
                      <p className="font-medium">{ins.provider}</p>
                      
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-1 mt-3 text-sm">
                        {ins.policyNumber && (
                          <div><span className="text-muted-foreground text-xs">Policennr.:</span><p className="font-medium text-xs">{ins.policyNumber}</p></div>
                        )}
                        {ins.monthlyPremium && (
                          <div><span className="text-muted-foreground text-xs">Monatsbeitrag:</span><p className="font-medium text-xs flex items-center gap-0.5"><Euro className="w-3 h-3" />{ins.monthlyPremium}</p></div>
                        )}
                        {ins.deductible && (
                          <div><span className="text-muted-foreground text-xs">Selbstbeteiligung:</span><p className="font-medium text-xs">{ins.deductible}</p></div>
                        )}
                        {ins.coverageAmount && (
                          <div><span className="text-muted-foreground text-xs">Deckungssumme:</span><p className="font-medium text-xs">{ins.coverageAmount}</p></div>
                        )}
                        {ins.startDate && (
                          <div><span className="text-muted-foreground text-xs">Vertragsbeginn:</span><p className="font-medium text-xs">{new Date(ins.startDate).toLocaleDateString("de-DE")}</p></div>
                        )}
                        {ins.cancellationPeriod && (
                          <div><span className="text-muted-foreground text-xs">Kündigungsfrist:</span><p className="font-medium text-xs">{ins.cancellationPeriod}</p></div>
                        )}
                      </div>

                      {ins.coverageDetails && (
                        <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{ins.coverageDetails}</p>
                      )}

                      {(ins.contactPhone || ins.contactEmail) && (
                        <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                          {ins.contactPhone && <span>Tel: {ins.contactPhone}</span>}
                          {ins.contactEmail && <span>{ins.contactEmail}</span>}
                        </div>
                      )}
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => { if (confirm("Versicherung löschen?")) deleteInsurance.mutate({ id: ins.id }); }}>
                      <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CreateInsuranceForm({
  pets,
  onSubmit,
  isLoading,
}: {
  pets: any[];
  onSubmit: (data: any) => void;
  isLoading: boolean;
}) {
  const [petId, setPetId] = useState<string>("");
  const [type, setType] = useState<string>("krankenversicherung");
  const [provider, setProvider] = useState("");
  const [policyNumber, setPolicyNumber] = useState("");
  const [monthlyPremium, setMonthlyPremium] = useState("");
  const [deductible, setDeductible] = useState("");
  const [coverageAmount, setCoverageAmount] = useState("");
  const [coverageDetails, setCoverageDetails] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [cancellationPeriod, setCancellationPeriod] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [notes, setNotes] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          petId: Number(petId),
          type: type as any,
          provider,
          policyNumber: policyNumber || undefined,
          monthlyPremium: monthlyPremium || undefined,
          deductible: deductible || undefined,
          coverageAmount: coverageAmount || undefined,
          coverageDetails: coverageDetails || undefined,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
          cancellationPeriod: cancellationPeriod || undefined,
          contactPhone: contactPhone || undefined,
          contactEmail: contactEmail || undefined,
          notes: notes || undefined,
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
        <Label>Versicherungsart *</Label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="krankenversicherung">Tierkrankenversicherung</SelectItem>
            <SelectItem value="haftpflicht">Haftpflichtversicherung</SelectItem>
            <SelectItem value="op_versicherung">OP-Versicherung</SelectItem>
            <SelectItem value="sonstige">Sonstige</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div><Label>Anbieter *</Label><Input value={provider} onChange={e => setProvider(e.target.value)} placeholder="z.B. Agila, Allianz, HanseMerkur" required /></div>
      <div><Label>Policennummer</Label><Input value={policyNumber} onChange={e => setPolicyNumber(e.target.value)} placeholder="z.B. VP-123456" /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Monatsbeitrag (€)</Label><Input value={monthlyPremium} onChange={e => setMonthlyPremium(e.target.value)} placeholder="z.B. 45,90" /></div>
        <div><Label>Selbstbeteiligung</Label><Input value={deductible} onChange={e => setDeductible(e.target.value)} placeholder="z.B. 250€/Jahr" /></div>
      </div>
      <div><Label>Deckungssumme</Label><Input value={coverageAmount} onChange={e => setCoverageAmount(e.target.value)} placeholder="z.B. 5.000.000€ (Haftpflicht)" /></div>
      <div><Label>Leistungsumfang</Label><Textarea value={coverageDetails} onChange={e => setCoverageDetails(e.target.value)} placeholder="z.B. Ambulant, Stationär, OP, Zahnbehandlung..." rows={2} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Vertragsbeginn</Label><Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} /></div>
        <div><Label>Vertragsende</Label><Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} /></div>
      </div>
      <div><Label>Kündigungsfrist</Label><Input value={cancellationPeriod} onChange={e => setCancellationPeriod(e.target.value)} placeholder="z.B. 3 Monate zum Vertragsende" /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Kontakt-Telefon</Label><Input value={contactPhone} onChange={e => setContactPhone(e.target.value)} placeholder="z.B. 0800-123456" /></div>
        <div><Label>Kontakt-E-Mail</Label><Input value={contactEmail} onChange={e => setContactEmail(e.target.value)} placeholder="service@versicherung.de" /></div>
      </div>
      <div><Label>Notizen</Label><Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Weitere Hinweise..." rows={2} /></div>
      <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={isLoading || !petId || !provider}>
        {isLoading ? "Speichern..." : "Versicherung speichern"}
      </Button>
    </form>
  );
}
