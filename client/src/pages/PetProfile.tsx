import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useRoute } from "wouter";
import { Syringe, Pill, FileText, Camera, Trash2, Plus, ArrowLeft, Edit, Stethoscope } from "lucide-react";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { Link } from "wouter";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const speciesOptions = [
  { value: "Hund", label: "Hund" },
  { value: "Katze", label: "Katze" },
  { value: "Pferd", label: "Pferd" },
  { value: "Kaninchen", label: "Kaninchen" },
  { value: "Hamster", label: "Hamster" },
  { value: "Vogel", label: "Vogel" },
  { value: "Reptil", label: "Reptil" },
  { value: "Fisch", label: "Fisch" },
  { value: "Sonstiges", label: "Sonstiges" },
];

export default function PetProfile() {
  const [, params] = useRoute("/pets/:id");
  const petId = Number(params?.id);
  const { isAuthenticated } = useAuth();
  const [editOpen, setEditOpen] = useState(false);

  const petQuery = trpc.pets.getById.useQuery({ id: petId }, { enabled: isAuthenticated && !!petId });
  const vaccinationsQuery = trpc.vaccinations.listByPet.useQuery({ petId }, { enabled: isAuthenticated && !!petId });
  const medicationsQuery = trpc.medications.listByPet.useQuery({ petId }, { enabled: isAuthenticated && !!petId });
  const healthNotesQuery = trpc.healthNotes.listByPet.useQuery({ petId }, { enabled: isAuthenticated && !!petId });
  const vetsQuery = trpc.vets.list.useQuery(undefined, { enabled: isAuthenticated });
  const utils = trpc.useUtils();

  const updatePet = trpc.pets.update.useMutation({
    onSuccess: () => {
      utils.pets.getById.invalidate({ id: petId });
      setEditOpen(false);
      toast.success("Profil aktualisiert!");
    },
    onError: () => toast.error("Fehler beim Aktualisieren"),
  });

  const uploadPhoto = trpc.pets.uploadPhoto.useMutation({
    onSuccess: () => {
      utils.pets.getById.invalidate({ id: petId });
      toast.success("Foto hochgeladen!");
    },
    onError: () => toast.error("Fehler beim Hochladen"),
  });

  const deletePet = trpc.pets.delete.useMutation({
    onSuccess: () => {
      window.location.href = "/dashboard";
    },
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Datei zu groß (max. 5 MB)");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1];
      uploadPhoto.mutate({ petId, photoBase64: base64, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  if (!petQuery.data) {
    return (
      <div className="container py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-32 bg-muted rounded" />
          <div className="h-48 bg-muted rounded-xl" />
        </div>
      </div>
    );
  }

  const pet = petQuery.data;
  const vaccinations = vaccinationsQuery.data || [];
  const medications = medicationsQuery.data || [];
  const healthNotes = healthNotesQuery.data || [];

  const speciesEmoji: Record<string, string> = {
    Hund: "🐕", Katze: "🐈", Pferd: "🐴", Kaninchen: "🐇",
    Hamster: "🐹", Vogel: "🐦", Reptil: "🦎", Fisch: "🐟",
  };

  return (
    <div className="container py-8 md:py-12">
      {/* Back Link */}
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" />
        Zurück zur Übersicht
      </Link>

      {/* Pet Header */}
      <div className="flex flex-col md:flex-row items-start gap-6 mb-8">
        {/* Photo */}
        <div className="relative group">
          <div className="w-28 h-28 rounded-2xl bg-primary/10 flex items-center justify-center overflow-hidden">
            {pet.photoUrl ? (
              <img src={pet.photoUrl} alt={pet.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-4xl">{speciesEmoji[pet.species] || "🐾"}</span>
            )}
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute inset-0 bg-black/30 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
          >
            <Camera className="w-6 h-6 text-white" />
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
        </div>

        <div className="flex-1">
          <h1 className="text-3xl font-serif font-semibold">{pet.name}</h1>
          <div className="flex flex-wrap gap-3 mt-2 text-sm text-muted-foreground">
            <span>{pet.species}</span>
            {pet.breed && <><span>·</span><span>{pet.breed}</span></>}
            {pet.gender && pet.gender !== "unknown" && (
              <><span>·</span><span>{pet.gender === "male" ? "Männlich" : "Weiblich"}</span></>
            )}
            {pet.dateOfBirth && (
              <><span>·</span><span>Geb. {new Date(pet.dateOfBirth).toLocaleDateString("de-DE")}</span></>
            )}
          </div>
          {pet.chipNumber && <p className="text-xs text-muted-foreground mt-1">Chip: {pet.chipNumber}</p>}
          {pet.passportNumber && <p className="text-xs text-muted-foreground">Pass: {pet.passportNumber}</p>}
          {pet.tassoNumber && <p className="text-xs text-muted-foreground">TASSO: {pet.tassoNumber}</p>}
        </div>

        <div className="flex gap-2">
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Edit className="w-4 h-4 mr-1" /> Bearbeiten
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="font-serif">Profil bearbeiten</DialogTitle>
              </DialogHeader>
              <EditPetForm pet={pet} onSubmit={(data) => updatePet.mutate({ id: petId, ...data })} isLoading={updatePet.isPending} />
            </DialogContent>
          </Dialog>
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:text-destructive"
            onClick={() => {
              if (confirm("Möchtest du dieses Haustier wirklich löschen?")) {
                deletePet.mutate({ id: petId });
              }
            }}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="vaccinations" className="space-y-6">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="vaccinations" className="gap-2">
            <Syringe className="w-4 h-4" />
            Impfungen
          </TabsTrigger>
          <TabsTrigger value="medications" className="gap-2">
            <Pill className="w-4 h-4" />
            Medikamente
          </TabsTrigger>
          <TabsTrigger value="notes" className="gap-2">
            <FileText className="w-4 h-4" />
            Notizen
          </TabsTrigger>
          <TabsTrigger value="vets" className="gap-2">
            <Stethoscope className="w-4 h-4" />
            Tierärzte
          </TabsTrigger>
        </TabsList>

        {/* Vaccinations Tab */}
        <TabsContent value="vaccinations">
          <VaccinationsTab petId={petId} vaccinations={vaccinations} />
        </TabsContent>

        {/* Medications Tab */}
        <TabsContent value="medications">
          <MedicationsTab petId={petId} medications={medications} />
        </TabsContent>

        {/* Health Notes Tab */}
        <TabsContent value="notes">
          <HealthNotesTab petId={petId} notes={healthNotes} />
        </TabsContent>

        {/* Vets Tab */}
        <TabsContent value="vets">
          <VetsTab vets={vetsQuery.data || []} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function VaccinationsTab({ petId, vaccinations }: { petId: number; vaccinations: any[] }) {
  const [open, setOpen] = useState(false);
  const [vaccineName, setVaccineName] = useState("");
  const [vaccinationDate, setVaccinationDate] = useState("");
  const [nextDueDate, setNextDueDate] = useState("");
  const [vetName, setVetName] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [batchNumber, setBatchNumber] = useState("");
  const utils = trpc.useUtils();

  const createVacc = trpc.vaccinations.create.useMutation({
    onSuccess: () => {
      utils.vaccinations.listByPet.invalidate({ petId });
      utils.vaccinations.upcoming.invalidate();
      setOpen(false);
      resetForm();
      toast.success("Impfung hinzugefügt!");
    },
    onError: () => toast.error("Fehler beim Speichern"),
  });

  const deleteVacc = trpc.vaccinations.delete.useMutation({
    onSuccess: () => {
      utils.vaccinations.listByPet.invalidate({ petId });
      utils.vaccinations.upcoming.invalidate();
      toast.success("Impfung gelöscht");
    },
  });

  const resetForm = () => {
    setVaccineName(""); setVaccinationDate(""); setNextDueDate("");
    setVetName(""); setManufacturer(""); setBatchNumber("");
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif text-lg font-semibold">Impfungen</h3>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-primary text-primary-foreground">
              <Plus className="w-4 h-4 mr-1" /> Impfung
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-serif">Neue Impfung eintragen</DialogTitle>
            </DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); createVacc.mutate({ petId, vaccineName, vaccinationDate, nextDueDate: nextDueDate || undefined, vetName: vetName || undefined, manufacturer: manufacturer || undefined, batchNumber: batchNumber || undefined }); }} className="space-y-3">
              <div><Label>Impfstoff *</Label><Input value={vaccineName} onChange={e => setVaccineName(e.target.value)} placeholder="z.B. Tollwut" required /></div>
              <div><Label>Impfdatum *</Label><Input type="date" value={vaccinationDate} onChange={e => setVaccinationDate(e.target.value)} required /></div>
              <div><Label>Nächster Termin</Label><Input type="date" value={nextDueDate} onChange={e => setNextDueDate(e.target.value)} /></div>
              <div><Label>Tierarzt</Label><Input value={vetName} onChange={e => setVetName(e.target.value)} placeholder="z.B. Dr. Müller" /></div>
              <div><Label>Hersteller</Label><Input value={manufacturer} onChange={e => setManufacturer(e.target.value)} /></div>
              <div><Label>Chargennummer</Label><Input value={batchNumber} onChange={e => setBatchNumber(e.target.value)} /></div>
              <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={createVacc.isPending}>
                {createVacc.isPending ? "Speichern..." : "Speichern"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {vaccinations.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8 text-center">Noch keine Impfungen eingetragen.</p>
      ) : (
        <div className="space-y-3">
          {vaccinations.map(v => (
            <Card key={v.id} className="border-border/50">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">{v.vaccineName}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(v.vaccinationDate).toLocaleDateString("de-DE")}
                    {v.vetName && ` · ${v.vetName}`}
                    {v.manufacturer && ` · ${v.manufacturer}`}
                  </p>
                  {v.nextDueDate && (
                    <p className="text-xs text-primary mt-0.5">
                      Nächster Termin: {new Date(v.nextDueDate).toLocaleDateString("de-DE")}
                    </p>
                  )}
                </div>
                <Button variant="ghost" size="sm" onClick={() => deleteVacc.mutate({ id: v.id })}>
                  <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function MedicationsTab({ petId, medications }: { petId: number; medications: any[] }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const utils = trpc.useUtils();

  const createMed = trpc.medications.create.useMutation({
    onSuccess: () => {
      utils.medications.listByPet.invalidate({ petId });
      setOpen(false);
      setName(""); setDosage(""); setFrequency(""); setStartDate(""); setEndDate("");
      toast.success("Medikament hinzugefügt!");
    },
    onError: () => toast.error("Fehler beim Speichern"),
  });

  const deleteMed = trpc.medications.delete.useMutation({
    onSuccess: () => {
      utils.medications.listByPet.invalidate({ petId });
      toast.success("Medikament gelöscht");
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif text-lg font-semibold">Medikamente</h3>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-primary text-primary-foreground">
              <Plus className="w-4 h-4 mr-1" /> Medikament
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-serif">Neues Medikament</DialogTitle>
            </DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); createMed.mutate({ petId, name, dosage: dosage || undefined, frequency: frequency || undefined, startDate: startDate || undefined, endDate: endDate || undefined }); }} className="space-y-3">
              <div><Label>Name *</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="z.B. Frontline" required /></div>
              <div><Label>Dosierung</Label><Input value={dosage} onChange={e => setDosage(e.target.value)} placeholder="z.B. 1 Tablette" /></div>
              <div><Label>Häufigkeit</Label><Input value={frequency} onChange={e => setFrequency(e.target.value)} placeholder="z.B. Täglich" /></div>
              <div><Label>Startdatum</Label><Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} /></div>
              <div><Label>Enddatum</Label><Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} /></div>
              <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={createMed.isPending}>
                {createMed.isPending ? "Speichern..." : "Speichern"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {medications.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8 text-center">Noch keine Medikamente eingetragen.</p>
      ) : (
        <div className="space-y-3">
          {medications.map(m => (
            <Card key={m.id} className="border-border/50">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">{m.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {m.dosage && `${m.dosage}`}{m.frequency && ` · ${m.frequency}`}
                  </p>
                  {m.startDate && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Ab {new Date(m.startDate).toLocaleDateString("de-DE")}
                      {m.endDate && ` bis ${new Date(m.endDate).toLocaleDateString("de-DE")}`}
                    </p>
                  )}
                </div>
                <Button variant="ghost" size="sm" onClick={() => deleteMed.mutate({ id: m.id })}>
                  <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

const noteCategories = [
  { value: "gesundheit", label: "Gesundheit" },
  { value: "verhalten", label: "Verhalten" },
  { value: "fuetterung", label: "Fütterung" },
  { value: "besonderheiten", label: "Besonderheiten" },
  { value: "sonstiges", label: "Sonstiges" },
];

function HealthNotesTab({ petId, notes }: { petId: number; notes: any[] }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [noteDate, setNoteDate] = useState("");
  const [category, setCategory] = useState("gesundheit");
  const [filterCategory, setFilterCategory] = useState("alle");
  const utils = trpc.useUtils();

  const createNote = trpc.healthNotes.create.useMutation({
    onSuccess: () => {
      utils.healthNotes.listByPet.invalidate({ petId });
      setOpen(false);
      setTitle(""); setContent(""); setNoteDate(""); setCategory("gesundheit");
      toast.success("Notiz hinzugefügt!");
    },
    onError: () => toast.error("Fehler beim Speichern"),
  });

  const deleteNote = trpc.healthNotes.delete.useMutation({
    onSuccess: () => {
      utils.healthNotes.listByPet.invalidate({ petId });
      toast.success("Notiz gelöscht");
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif text-lg font-semibold">Gesundheitsnotizen</h3>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-primary text-primary-foreground">
              <Plus className="w-4 h-4 mr-1" /> Notiz
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-serif">Neue Gesundheitsnotiz</DialogTitle>
            </DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); createNote.mutate({ petId, title, content: content || undefined, noteDate: noteDate || undefined, category }); }} className="space-y-3">
              <div><Label>Titel *</Label><Input value={title} onChange={e => setTitle(e.target.value)} placeholder="z.B. Kontrolluntersuchung" required /></div>
              <div>
                <Label>Kategorie</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {noteCategories.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Datum</Label><Input type="date" value={noteDate} onChange={e => setNoteDate(e.target.value)} /></div>
              <div><Label>Notizen</Label><Textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Details..." rows={4} /></div>
              <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={createNote.isPending}>
                {createNote.isPending ? "Speichern..." : "Speichern"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Category Filter */}
      {notes.length > 0 && (
        <div className="flex gap-2 mb-4 flex-wrap">
          <Button variant={filterCategory === "alle" ? "default" : "outline"} size="sm" onClick={() => setFilterCategory("alle")}>Alle</Button>
          {noteCategories.map(c => (
            <Button key={c.value} variant={filterCategory === c.value ? "default" : "outline"} size="sm" onClick={() => setFilterCategory(c.value)}>{c.label}</Button>
          ))}
        </div>
      )}

      {notes.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8 text-center">Noch keine Notizen vorhanden.</p>
      ) : (
        <div className="space-y-3">
          {notes.filter(n => filterCategory === "alle" || n.category === filterCategory).map(n => (
            <Card key={n.id} className="border-border/50">
              <CardContent className="p-4 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm">{n.title}</p>
                    {n.category && <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary">{noteCategories.find(c => c.value === n.category)?.label || n.category}</span>}
                  </div>
                  {n.noteDate && <p className="text-xs text-muted-foreground">{new Date(n.noteDate).toLocaleDateString("de-DE")}</p>}
                  {n.content && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{n.content}</p>}
                </div>
                <Button variant="ghost" size="sm" onClick={() => deleteNote.mutate({ id: n.id })}>
                  <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function EditPetForm({
  pet,
  onSubmit,
  isLoading,
}: {
  pet: any;
  onSubmit: (data: { name?: string; species?: string; breed?: string; gender?: "male" | "female" | "unknown"; dateOfBirth?: string; chipNumber?: string; passportNumber?: string; tassoNumber?: string }) => void;
  isLoading: boolean;
}) {
  const [name, setName] = useState(pet.name || "");
  const [species, setSpecies] = useState(pet.species || "");
  const [breed, setBreed] = useState(pet.breed || "");
  const [gender, setGender] = useState<"male" | "female" | "unknown">(pet.gender || "unknown");
  const [dateOfBirth, setDateOfBirth] = useState(pet.dateOfBirth || "");
  const [chipNumber, setChipNumber] = useState(pet.chipNumber || "");
  const [passportNumber, setPassportNumber] = useState(pet.passportNumber || "");
  const [tassoNumber, setTassoNumber] = useState(pet.tassoNumber || "");

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit({ name, species, breed: breed || undefined, gender, dateOfBirth: dateOfBirth || undefined, chipNumber: chipNumber || undefined, passportNumber: passportNumber || undefined, tassoNumber: tassoNumber || undefined }); }} className="space-y-3">
      <div><Label>Name *</Label><Input value={name} onChange={e => setName(e.target.value)} required /></div>
      <div>
        <Label>Tierart *</Label>
        <Select value={species} onValueChange={setSpecies}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {speciesOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div><Label>Rasse</Label><Input value={breed} onChange={e => setBreed(e.target.value)} /></div>
      <div>
        <Label>Geschlecht</Label>
        <Select value={gender} onValueChange={(v) => setGender(v as "male" | "female" | "unknown")}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="male">Männlich</SelectItem>
            <SelectItem value="female">Weiblich</SelectItem>
            <SelectItem value="unknown">Unbekannt</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div><Label>Geburtsdatum</Label><Input type="date" value={dateOfBirth} onChange={e => setDateOfBirth(e.target.value)} /></div>
      <div><Label>Chipnummer</Label><Input value={chipNumber} onChange={e => setChipNumber(e.target.value)} placeholder="z.B. 276098100751313" /></div>
      <div><Label>Passnummer</Label><Input value={passportNumber} onChange={e => setPassportNumber(e.target.value)} placeholder="z.B. DE 01 0668442" /></div>
      <div><Label>TASSO-Nr.</Label><Input value={tassoNumber} onChange={e => setTassoNumber(e.target.value)} placeholder="z.B. 2.364.368" /></div>
      <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={isLoading}>
        {isLoading ? "Speichern..." : "Änderungen speichern"}
      </Button>
    </form>
  );
}

function VetsTab({ vets }: { vets: any[] }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [clinic, setClinic] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const utils = trpc.useUtils();

  const createVet = trpc.vets.create.useMutation({
    onSuccess: () => {
      utils.vets.list.invalidate();
      setOpen(false);
      setName(""); setClinic(""); setAddress(""); setCity(""); setPhone(""); setEmail("");
      toast.success("Tierarzt hinzugefügt!");
    },
    onError: () => toast.error("Fehler beim Speichern"),
  });

  const deleteVet = trpc.vets.delete.useMutation({
    onSuccess: () => {
      utils.vets.list.invalidate();
      toast.success("Tierarzt gelöscht");
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif text-lg font-semibold">Meine Tierärzte</h3>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-primary text-primary-foreground">
              <Plus className="w-4 h-4 mr-1" /> Tierarzt
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-serif">Neuen Tierarzt hinzufügen</DialogTitle>
            </DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); createVet.mutate({ name, clinic: clinic || undefined, address: address || undefined, city: city || undefined, phone: phone || undefined, email: email || undefined }); }} className="space-y-3">
              <div><Label>Name *</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="z.B. Dr. Müller" required /></div>
              <div><Label>Praxis/Klinik</Label><Input value={clinic} onChange={e => setClinic(e.target.value)} placeholder="z.B. Tierklinik Süd" /></div>
              <div><Label>Adresse</Label><Input value={address} onChange={e => setAddress(e.target.value)} placeholder="z.B. Tulpenweg 2" /></div>
              <div><Label>Stadt</Label><Input value={city} onChange={e => setCity(e.target.value)} placeholder="z.B. Darmstadt" /></div>
              <div><Label>Telefon</Label><Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="z.B. 06151-21112" /></div>
              <div><Label>E-Mail</Label><Input value={email} onChange={e => setEmail(e.target.value)} placeholder="z.B. praxis@tierarzt.de" /></div>
              <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={createVet.isPending}>
                {createVet.isPending ? "Speichern..." : "Speichern"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {vets.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8 text-center">Noch keine Tierärzte gespeichert.</p>
      ) : (
        <div className="space-y-3">
          {vets.map(v => (
            <Card key={v.id} className="border-border/50">
              <CardContent className="p-4 flex items-start justify-between">
                <div>
                  <p className="font-medium text-sm">{v.name}</p>
                  {v.clinic && <p className="text-xs text-muted-foreground">{v.clinic}</p>}
                  <p className="text-xs text-muted-foreground">
                    {v.address && `${v.address}, `}{v.city || ""}
                  </p>
                  {v.phone && <p className="text-xs text-muted-foreground">Tel: {v.phone}</p>}
                  {v.email && <p className="text-xs text-muted-foreground">{v.email}</p>}
                </div>
                <Button variant="ghost" size="sm" onClick={() => deleteVet.mutate({ id: v.id })}>
                  <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
