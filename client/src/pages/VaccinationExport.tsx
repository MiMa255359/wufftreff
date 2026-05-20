import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Download, ArrowLeft, Printer } from "lucide-react";
import { useState, useRef } from "react";
import { Link } from "wouter";

export default function VaccinationExport() {
  const { isAuthenticated } = useAuth();
  const [selectedPetId, setSelectedPetId] = useState<string>("");
  const printRef = useRef<HTMLDivElement>(null);

  const petsQuery = trpc.pets.list.useQuery(undefined, { enabled: isAuthenticated });
  const exportQuery = trpc.export.vaccinationPass.useQuery(
    { petId: Number(selectedPetId) },
    { enabled: isAuthenticated && !!selectedPetId }
  );

  const handlePrint = () => {
    if (!printRef.current) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html><head><title>Impfpass - ${exportQuery.data?.pet?.name}</title>
      <style>
        body { font-family: 'Georgia', serif; padding: 40px; color: #333; }
        h1 { color: #6b5b95; border-bottom: 2px solid #6b5b95; padding-bottom: 10px; }
        h2 { color: #6b5b95; margin-top: 30px; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; }
        th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; font-size: 13px; }
        th { background: #f5f0ff; color: #6b5b95; }
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 15px; }
        .info-item { padding: 8px; background: #f9f7ff; border-radius: 4px; }
        .info-label { font-size: 11px; color: #888; text-transform: uppercase; }
        .info-value { font-size: 14px; margin-top: 2px; }
        .footer { margin-top: 40px; font-size: 11px; color: #999; border-top: 1px solid #eee; padding-top: 10px; }
        @media print { body { padding: 20px; } }
      </style></head><body>
      ${printRef.current.innerHTML}
      <div class="footer">Erstellt mit PetPal · ${new Date().toLocaleDateString("de-DE")} · Digitaler Heimtierausweis</div>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  if (!isAuthenticated) {
    return (
      <div className="container py-12 text-center">
        <FileText className="w-16 h-16 mx-auto text-primary/40 mb-4" />
        <h1 className="font-serif text-3xl text-primary mb-2">Impfpass Export</h1>
        <p className="text-muted-foreground">Bitte melde dich an.</p>
      </div>
    );
  }

  const pet = exportQuery.data?.pet;
  const vaccinations = exportQuery.data?.vaccinations || [];

  return (
    <div className="container py-8 max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div>
          <h1 className="font-serif text-3xl text-primary">Impfpass Export</h1>
          <p className="text-sm text-muted-foreground">Impfpass als PDF drucken oder speichern</p>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <Select value={selectedPetId} onValueChange={setSelectedPetId}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Tier auswählen" />
          </SelectTrigger>
          <SelectContent>
            {petsQuery.data?.map((pet: any) => (
              <SelectItem key={pet.id} value={String(pet.id)}>{pet.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedPetId && exportQuery.data && (
          <Button onClick={handlePrint} className="bg-primary text-primary-foreground">
            <Printer className="w-4 h-4 mr-1" /> Drucken / Als PDF speichern
          </Button>
        )}
      </div>

      {!selectedPetId && (
        <div className="text-center py-16">
          <FileText className="w-16 h-16 mx-auto text-primary/30 mb-4" />
          <p className="text-muted-foreground">Wähle ein Tier aus, um den Impfpass zu exportieren.</p>
        </div>
      )}

      {selectedPetId && exportQuery.isLoading && (
        <div className="text-center py-16"><p className="text-muted-foreground">Lade Daten...</p></div>
      )}

      {pet && (
        <Card className="border-primary/20">
          <CardContent className="p-6" ref={printRef}>
            <h1 style={{ color: "#6b5b95", borderBottom: "2px solid #6b5b95", paddingBottom: "10px", fontFamily: "Georgia, serif" }}>
              Digitaler Impfpass – {pet.name}
            </h1>

            <h2 style={{ color: "#6b5b95", marginTop: "25px", fontFamily: "Georgia, serif" }}>Tierdaten</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "15px" }}>
              <div style={{ padding: "8px", background: "#f9f7ff", borderRadius: "4px" }}>
                <div style={{ fontSize: "11px", color: "#888", textTransform: "uppercase" }}>Name</div>
                <div style={{ fontSize: "14px", marginTop: "2px" }}>{pet.name}</div>
              </div>
              <div style={{ padding: "8px", background: "#f9f7ff", borderRadius: "4px" }}>
                <div style={{ fontSize: "11px", color: "#888", textTransform: "uppercase" }}>Tierart / Rasse</div>
                <div style={{ fontSize: "14px", marginTop: "2px" }}>{pet.species} {pet.breed ? `/ ${pet.breed}` : ""}</div>
              </div>
              <div style={{ padding: "8px", background: "#f9f7ff", borderRadius: "4px" }}>
                <div style={{ fontSize: "11px", color: "#888", textTransform: "uppercase" }}>Geburtsdatum</div>
                <div style={{ fontSize: "14px", marginTop: "2px" }}>{pet.dateOfBirth ? new Date(pet.dateOfBirth).toLocaleDateString("de-DE") : "–"}</div>
              </div>
              <div style={{ padding: "8px", background: "#f9f7ff", borderRadius: "4px" }}>
                <div style={{ fontSize: "11px", color: "#888", textTransform: "uppercase" }}>Geschlecht</div>
                <div style={{ fontSize: "14px", marginTop: "2px" }}>{pet.gender === "male" ? "Männlich" : pet.gender === "female" ? "Weiblich" : "Unbekannt"}</div>
              </div>
              {pet.chipNumber && (
                <div style={{ padding: "8px", background: "#f9f7ff", borderRadius: "4px" }}>
                  <div style={{ fontSize: "11px", color: "#888", textTransform: "uppercase" }}>Chipnummer</div>
                  <div style={{ fontSize: "14px", marginTop: "2px" }}>{pet.chipNumber}</div>
                </div>
              )}
              {pet.passportNumber && (
                <div style={{ padding: "8px", background: "#f9f7ff", borderRadius: "4px" }}>
                  <div style={{ fontSize: "11px", color: "#888", textTransform: "uppercase" }}>Passnummer</div>
                  <div style={{ fontSize: "14px", marginTop: "2px" }}>{pet.passportNumber}</div>
                </div>
              )}
              {pet.tassoNumber && (
                <div style={{ padding: "8px", background: "#f9f7ff", borderRadius: "4px" }}>
                  <div style={{ fontSize: "11px", color: "#888", textTransform: "uppercase" }}>TASSO-Nr.</div>
                  <div style={{ fontSize: "14px", marginTop: "2px" }}>{pet.tassoNumber}</div>
                </div>
              )}
            </div>

            <h2 style={{ color: "#6b5b95", marginTop: "30px", fontFamily: "Georgia, serif" }}>Impfungen</h2>
            {vaccinations.length === 0 ? (
              <p style={{ color: "#999", marginTop: "10px" }}>Keine Impfungen eingetragen.</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "15px" }}>
                <thead>
                  <tr>
                    <th style={{ border: "1px solid #ddd", padding: "8px 12px", background: "#f5f0ff", color: "#6b5b95", textAlign: "left", fontSize: "13px" }}>Impfung</th>
                    <th style={{ border: "1px solid #ddd", padding: "8px 12px", background: "#f5f0ff", color: "#6b5b95", textAlign: "left", fontSize: "13px" }}>Datum</th>
                    <th style={{ border: "1px solid #ddd", padding: "8px 12px", background: "#f5f0ff", color: "#6b5b95", textAlign: "left", fontSize: "13px" }}>Gültig bis</th>
                    <th style={{ border: "1px solid #ddd", padding: "8px 12px", background: "#f5f0ff", color: "#6b5b95", textAlign: "left", fontSize: "13px" }}>Hersteller</th>
                    <th style={{ border: "1px solid #ddd", padding: "8px 12px", background: "#f5f0ff", color: "#6b5b95", textAlign: "left", fontSize: "13px" }}>Tierarzt</th>
                  </tr>
                </thead>
                <tbody>
                  {vaccinations.map((v: any) => (
                    <tr key={v.id}>
                      <td style={{ border: "1px solid #ddd", padding: "8px 12px", fontSize: "13px" }}>{v.vaccineName}</td>
                      <td style={{ border: "1px solid #ddd", padding: "8px 12px", fontSize: "13px" }}>{v.vaccinationDate ? new Date(v.vaccinationDate).toLocaleDateString("de-DE") : "–"}</td>
                      <td style={{ border: "1px solid #ddd", padding: "8px 12px", fontSize: "13px" }}>{v.validUntil ? new Date(v.validUntil).toLocaleDateString("de-DE") : "–"}</td>
                      <td style={{ border: "1px solid #ddd", padding: "8px 12px", fontSize: "13px" }}>{v.manufacturer || "–"}</td>
                      <td style={{ border: "1px solid #ddd", padding: "8px 12px", fontSize: "13px" }}>{v.vetName || "–"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
