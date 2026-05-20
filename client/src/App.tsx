
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import {
  Activity,
  ArrowLeft,
  Ban,
  Bell,
  Bot,
  CalendarDays,
  Camera,
  Cat,
  Check,
  ChevronLeft,
  ChevronRight,
  Dog,
  EyeOff,
  FileText,
  Flag,
  HeartPulse,
  Home,
  MapPin,
  Navigation,
  PawPrint,
  Phone,
  Plus,
  Radar,
  Save,
  ScanLine,
  Send,
  Shield,
  Stethoscope,
  Syringe,
  Timer,
  Trash2,
  Users,
  X,
  Zap,
} from "lucide-react";
import type { ComponentType } from "react";
import { useEffect, useMemo, useRef, useState } from "react";

type Tab = "home" | "profile" | "radar" | "health" | "assistant" | "emergency" | "calendar";
type NavTab = Exclude<Tab, "profile">;
type IconComponent = ComponentType<{ className?: string; style?: React.CSSProperties }>;
type Compatibility = "Sehr passend" | "Neutral" | "Besser Abstand halten";
type MeetRequestStatus = "offen" | "angenommen" | "abgelehnt";
type PetProfile = {
  tassoNumber: string; microchipNumber: string; passportNumber: string;
  insuranceProvider: string; insuranceNumber: string; vetPractice: string;
  vetCustomerNumber: string; allergies: string; medications: string;
  feedingNotes: string; emergencyNotes: string;
};
type NearbyDog = {
  id: string; name: string; breed: string; age: string; character: string;
  distance: string; area: string; visibility: string; compatibility: Compatibility;
  reason: string; walkStyle: string; gender: "male" | "female"; accent: string;
};

const pets = [
  { id: 1, name: "Milo", type: "Hund", icon: Dog, age: "4 Jahre", weight: "18,4 kg", status: "Impfung in 12 Tagen", gender: "male", accent: "#6BAED6" },
  { id: 2, name: "Luna", type: "Katze", icon: Cat, age: "2 Jahre", weight: "4,8 kg", status: "Alles aktuell", gender: "female", accent: "#F4A7B9" },
];

const defaultProfiles: Record<number, PetProfile> = {
  1: {
    tassoNumber: "TASSO-4982-7711", microchipNumber: "276098104563218",
    passportNumber: "DE-HEIM-24-7718", insuranceProvider: "PetProtect Basis",
    insuranceNumber: "PP-2026-44192", vetPractice: "Tierarztpraxis am Park",
    vetCustomerNumber: "K-18402", allergies: "Keine bekannten Allergien. Empfindlich auf sehr fettiges Futter.",
    medications: "Zeckenschutz monatlich, nächster Check am Monatsende.",
    feedingNotes: "2 Mahlzeiten täglich, Trockenfutter morgens, Nassfutter abends.",
    emergencyNotes: "Bei starkem Hecheln oder Lahmheit direkt Praxis anrufen.",
  },
  2: {
    tassoNumber: "TASSO-7721-0094", microchipNumber: "276098108884102",
    passportNumber: "DE-HEIM-25-1204", insuranceProvider: "Noch nicht hinterlegt",
    insuranceNumber: "", vetPractice: "Kleintierzentrum Mitte",
    vetCustomerNumber: "L-7720", allergies: "Keine bekannt.",
    medications: "Keine Dauermedikation.", feedingNotes: "Nassfutter morgens und abends, Snacks begrenzen.",
    emergencyNotes: "Transportbox steht im Flur. Bei Atemnot direkt Notdienst.",
  },
};

const reminders: Array<[string, string, IconComponent, number]> = [
  ["Heute", "Milos Zeckenschutz prüfen", Syringe, 1],
  ["Morgen", "Luna: Futtervorrat auffüllen", Bell, 2],
  ["12 Tage", "Milo: Jahresimpfung", CalendarDays, 1],
];

const vitalsPerPet: Record<number, Array<{ label: string; value: string; delta: string; ok: boolean }>> = {
  1: [
    { label: "Gewicht", value: "18,4 kg", delta: "+0,2 kg", ok: true },
    { label: "Aktivität", value: "72 min", delta: "Ziel erreicht", ok: true },
    { label: "Medikamente", value: "1 offen", delta: "20:00 Uhr", ok: false },
  ],
  2: [
    { label: "Gewicht", value: "4,8 kg", delta: "stabil", ok: true },
    { label: "Aktivität", value: "30 min", delta: "Ziel erreicht", ok: true },
    { label: "Medikamente", value: "keine", delta: "alles gut", ok: true },
  ],
};

const assistantReplies = [
  "Bei akuten Symptomen bitte direkt eine Tierarztpraxis kontaktieren. Notiere Dauer, Futter, Verhalten und Temperatur.",
  "Das klingt nach etwas, das du beobachten solltest. Wenn es schlimmer wird oder dein Tier apathisch wirkt, bitte abklären lassen.",
  "Ich kann dir helfen, die Beobachtung zu strukturieren: Was hat sich verändert, seit wann, und gab es neues Futter oder Stress?",
];

const nearbyDogs: NearbyDog[] = [
  { id: "nala", name: "Nala", breed: "Labrador-Mix", age: "3 Jahre", character: "ruhig, sozial, spielt gerne kurz", distance: "ca. 450 m", area: "Rheinwiesen Nord", visibility: "noch 24 Min", compatibility: "Sehr passend", reason: "Milo und Nala sind beide freundlich und mögen kurze Spielpausen.", walkStyle: "lockere Runde, kein wildes Rennen", gender: "female", accent: "#F4A7B9" },
  { id: "bruno", name: "Bruno", breed: "Französische Bulldogge", age: "5 Jahre", character: "gelassen, mag Abstand am Anfang", distance: "ca. 900 m", area: "Hundepark Rheinbogen", visibility: "noch 37 Min", compatibility: "Neutral", reason: "Bruno braucht eine langsame Begrüßung. Paralleler Spaziergang besser als Freilauf.", walkStyle: "nebeneinander laufen, später schnuppern", gender: "male", accent: "#6BAED6" },
  { id: "kira", name: "Kira", breed: "Border Collie", age: "2 Jahre", character: "sehr aktiv, fordert stark zum Rennen auf", distance: "ca. 1,4 km", area: "Rheinwiesen Süd", visibility: "noch 12 Min", compatibility: "Besser Abstand halten", reason: "Kira ist heute sehr energiegeladen. Für Milo besser ein ruhiger Kontakt.", walkStyle: "lieber nicht direkt treffen", gender: "female", accent: "#F4A7B9" },
];

const tabs: Array<[NavTab, string, IconComponent]> = [
  ["home", "Start", Home], ["radar", "Radar", Radar],
  ["health", "Gesund", Activity], ["calendar", "Kalender", CalendarDays], ["emergency", "Notfall", Phone],
];

const T = {
  bg: "#F0F6FF", surface: "#FFFFFF", surfaceWarm: "#EEF4FF",
  border: "#BFDBFE", text: "#1E3A5F", textMid: "#3B6EA8", textMuted: "#93B8D8",
  amber: "#F59E0B", green: "#10B981", red: "#F43F5E", navy: "#2D7DD2",
  radius: "16px", radiusSm: "12px", radiusLg: "22px",
};

function readSaved<T>(key: string, fallback: T): T {
  try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : fallback; }
  catch { localStorage.removeItem(key); return fallback; }
}

const btn = (bg: string, color = "#fff"): React.CSSProperties => ({
  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
  backgroundColor: bg, color, border: bg === "transparent" ? `1.5px solid ${T.border}` : "none",
  borderRadius: T.radiusSm, padding: "13px 16px", fontSize: 14, fontWeight: 600,
  cursor: "pointer", width: "100%", fontFamily: "inherit", letterSpacing: "-0.1px",
});

function Div() { return <div style={{ height: 1, background: T.border }} />; }
function Gap({ h = 14 }: { h?: number }) { return <div style={{ height: h }} />; }

function Pill({ text, variant }: { text: string; variant: "green" | "amber" | "red" | "navy" }) {
  const c = { green: ["#E6F2EE","#2F6B57"], amber: ["#F7EEE2","#8A5020"], red: ["#F5E8E8","#8A3030"], navy: ["#E4EAF0","#1E2D3D"] }[variant];
  return <span style={{ padding: "3px 9px", borderRadius: 100, fontSize: 11, fontWeight: 700, background: c[0], color: c[1] }}>{text}</span>;
}

const calendarEvents = [
  { date: "2026-05-20", title: "Milos Zeckenschutz", petId: 1, type: "Medikament" },
  { date: "2026-05-21", title: "Luna: Futtervorrat", petId: 2, type: "Erinnerung" },
  { date: "2026-06-01", title: "Milo: Jahresimpfung", petId: 1, type: "Impfung" },
  { date: "2026-06-05", title: "Luna: Tierarzt Check", petId: 2, type: "Tierarzt" },
  { date: "2026-06-12", title: "Milo: Tierarzt", petId: 1, type: "Tierarzt" },
  { date: "2026-06-18", title: "Luna: Impfung", petId: 2, type: "Impfung" },
];

function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [pet, setPet] = useState(pets[0]);
  const [calMonth, setCalMonth] = useState(new Date(2026, 4, 1)); // Mai 2026
  const [profiles, setProfiles] = useState<Record<number,PetProfile>>(() => readSaved("petpal-profiles", defaultProfiles));
  const [radarOn, setRadarOn] = useState(false);
  const [vis, setVis] = useState(45);
  const [meets, setMeets] = useState<Record<string,MeetRequestStatus>>(() => readSaved("wufftreff-meets", {}));
  const [blocked, setBlocked] = useState<string[]>(() => readSaved("wufftreff-blocked", []));
  const [reported, setReported] = useState<string[]>(() => readSaved("wufftreff-reported", []));
  const [checked, setChecked] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [msgs, setMsgs] = useState([{ from: "WuffTreff", text: "Hi, ich bin dein Demo-Assistent. Beschreibe kurz, was dir bei deinem Tier auffällt." }]);
  const [events, setEvents] = useState(() => readSaved("wufftreff-events", calendarEvents));
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [newEvent, setNewEvent] = useState({ title: "", date: new Date().toISOString().split("T")[0], time: "09:00", petId: 1, type: "Tierarzt", reminder: 1 });

  function addEvent() {
    if (!newEvent.title.trim()) return;
    const updated = [...events, { ...newEvent }];
    setEvents(updated);
    localStorage.setItem("wufftreff-events", JSON.stringify(updated));
    setShowAddEvent(false);
    setNewEvent({ title: "", date: new Date().toISOString().split("T")[0], time: "09:00", petId: 1, type: "Tierarzt", reminder: 1 });
  }

  const [meds, setMeds] = useState<Array<{id:string; name:string; dosage:string; times:string[]; endDate:string; petId:number; givenSlots:string[]}>>(() => readSaved("wufftreff-meds", [
    { id: "1", name: "Zeckenschutz", dosage: "1 Tablette", times: ["08:00"], endDate: "2026-12-31", petId: 1, givenSlots: [] },
    { id: "2", name: "Vitaminpräparat", dosage: "2 Tropfen", times: ["08:00", "20:00"], endDate: "2026-06-30", petId: 2, givenSlots: [] },
  ]));
  const [showAddMed, setShowAddMed] = useState(false);
  const [newMed, setNewMed] = useState({ name: "", dosage: "", times: ["08:00"], endDate: "", petId: 1 });

  type Vaccine = { id: string; petId: number; name: string; date: string; nextDue: string; vet: string; batch: string; notes: string };
  const defaultVaccines: Vaccine[] = [
    { id: "v1", petId: 1, name: "Staupe / Parvo / Hepatitis (DHPPi)", date: "2024-05-10", nextDue: "2025-05-10", vet: "Dr. Weber", batch: "A4H21B", notes: "" },
    { id: "v2", petId: 1, name: "Tollwut (Rabisin)", date: "2024-05-10", nextDue: "2027-05-10", vet: "Dr. Weber", batch: "R9X04C", notes: "3 Jahre gültig" },
    { id: "v3", petId: 1, name: "Leptospirose", date: "2025-01-15", nextDue: "2026-01-15", vet: "Dr. Weber", batch: "L2M88D", notes: "" },
    { id: "v4", petId: 2, name: "Katzenschnupfen (Tricat)", date: "2024-06-01", nextDue: "2025-06-01", vet: "Dr. Müller", batch: "T7K33E", notes: "" },
    { id: "v5", petId: 2, name: "Leukose (FeLV)", date: "2024-06-01", nextDue: "2025-06-01", vet: "Dr. Müller", batch: "F3L19G", notes: "" },
  ];
  const [vaccines, setVaccines] = useState<Vaccine[]>(() => readSaved("wufftreff-vaccines", defaultVaccines));
  const [showAddVaccine, setShowAddVaccine] = useState(false);
  const [scanStep, setScanStep] = useState<"idle"|"apikey"|"photo"|"scanning"|"results"|"confirm">("idle");
  const [vaccinePhoto, setVaccinePhoto] = useState<string|null>(null);
  const [scanResults, setScanResults] = useState<Array<Omit<Vaccine,"id">>>([]);
  const [scanError, setScanError] = useState<string|null>(null);
  const [claudeApiKey, setClaudeApiKey] = useState<string>(() => localStorage.getItem("wufftreff-claude-key") ?? "");
  const [apiKeyInput, setApiKeyInput] = useState("");
  const blankVaccine = (): Omit<Vaccine,"id"> => ({ petId: pet.id, name: "", date: new Date().toISOString().split("T")[0], nextDue: "", vet: "", batch: "", notes: "" });
  const [newVaccine, setNewVaccine] = useState<Omit<Vaccine,"id">>(blankVaccine());

  function saveVaccine() {
    if (!newVaccine.name.trim()) return;
    const updated = [...vaccines, { ...newVaccine, id: Date.now().toString() }];
    setVaccines(updated);
    localStorage.setItem("wufftreff-vaccines", JSON.stringify(updated));
    setShowAddVaccine(false);
    setScanStep("idle");
    setVaccinePhoto(null);
    setNewVaccine(blankVaccine());
  }

  function saveAllScanResults() {
    const toAdd = scanResults.filter(v => v.name.trim()).map(v => ({ ...v, id: Date.now().toString() + Math.random() }));
    const updated = [...vaccines, ...toAdd];
    setVaccines(updated);
    localStorage.setItem("wufftreff-vaccines", JSON.stringify(updated));
    setShowAddVaccine(false);
    setScanStep("idle");
    setVaccinePhoto(null);
    setScanResults([]);
  }

  const scanFileRef = useRef<HTMLInputElement>(null);

  function openCameraForScan() {
    if (!claudeApiKey) { setScanStep("apikey"); setShowAddVaccine(true); return; }
    setScanStep("photo");
    setShowAddVaccine(true);
  }

  function triggerFilePicker() { scanFileRef.current?.click(); }

  async function handleScanFile(file: File) {
    setScanError(null);
    const reader = new FileReader();
    reader.onload = async ev => {
      const dataUrl = ev.target?.result as string;
      if (!dataUrl) return;
      setVaccinePhoto(dataUrl);
      setScanStep("scanning");
      try {
        const base64 = dataUrl.split(",")[1];
        const mediaType = (dataUrl.split(";")[0].split(":")[1] || "image/jpeg") as "image/jpeg"|"image/png"|"image/webp"|"image/gif";
        const res = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": claudeApiKey,
            "anthropic-version": "2023-06-01",
            "anthropic-dangerous-direct-browser-access": "true",
          },
          body: JSON.stringify({
            model: "claude-haiku-4-5",
            max_tokens: 1024,
            messages: [{ role: "user", content: [
              { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
              { type: "text", text: `Analysiere diesen Tierimpfpass und extrahiere ALLE Impfeinträge. Antworte NUR mit einem JSON-Array, nichts anderes:\n[{"name":"vollständiger Impfstoffname","date":"YYYY-MM-DD","nextDue":"YYYY-MM-DD","vet":"Tierarztname","batch":"Chargennummer","notes":"Notizen"}]\nWenn ein Feld nicht lesbar ist, nutze leeren String "". Wenn kein Datum erkennbar ist, schreibe "". Gib [] zurück wenn keine Impfungen erkennbar.` }
            ]}]
          }),
        });
        if (!res.ok) { const err = await res.json(); throw new Error(err.error?.message ?? `HTTP ${res.status}`); }
        const data = await res.json();
        const text = data.content?.[0]?.text ?? "";
        const match = text.match(/\[[\s\S]*\]/);
        if (!match) throw new Error("Keine strukturierten Daten erkannt");
        const parsed: Array<{name?:string;date?:string;nextDue?:string;vet?:string;batch?:string;notes?:string}> = JSON.parse(match[0]);
        const results = parsed.map(v => ({ petId: pet.id, name: v.name ?? "", date: v.date ?? "", nextDue: v.nextDue ?? "", vet: v.vet ?? "", batch: v.batch ?? "", notes: v.notes ?? "" }));
        setScanResults(results.length > 0 ? results : [blankVaccine()]);
        setScanStep("results");
      } catch (err: unknown) {
        setScanError(err instanceof Error ? err.message : "Unbekannter Fehler");
        setScanStep("confirm");
        setNewVaccine(blankVaccine());
      }
    };
    reader.readAsDataURL(file);
  }

  function deleteVaccine(id: string) {
    const updated = vaccines.filter(v => v.id !== id);
    setVaccines(updated);
    localStorage.setItem("wufftreff-vaccines", JSON.stringify(updated));
  }

  function addMed() {
    if (!newMed.name.trim()) return;
    const updated = [...meds, { ...newMed, id: Date.now().toString(), givenSlots: [] }];
    setMeds(updated);
    localStorage.setItem("wufftreff-meds", JSON.stringify(updated));
    setShowAddMed(false);
    setNewMed({ name: "", dosage: "", times: ["08:00"], endDate: "", petId: 1 });
  }
  function toggleMedSlot(medId: string, time: string) {
    const today = new Date().toISOString().split("T")[0];
    const slot = `${today}_${time}`;
    const updated = meds.map(m => m.id === medId ? { ...m, givenSlots: m.givenSlots.includes(slot) ? m.givenSlots.filter(s => s !== slot) : [...m.givenSlots, slot] } : m);
    setMeds(updated);
    localStorage.setItem("wufftreff-meds", JSON.stringify(updated));
  }

  const vitals = vitalsPerPet[pet.id] ?? vitalsPerPet[1];
  const isFemale = pet.gender === "female";
  const themeColor = isFemale ? "#C2608A" : "#1A5FAA";
  const themeGradient = isFemale
    ? "linear-gradient(145deg, #C2608A 0%, #A84E76 50%, #D4789C 100%)"
    : "linear-gradient(145deg, #1A5FAA 0%, #1050A0 50%, #0C7ABF 100%)";
  const pct = useMemo(() => Math.round((checked.length / reminders.length) * 100), [checked.length]);
  const prof = profiles[pet.id] ?? defaultProfiles[pet.id];
  const PetIcon = pet.icon;
  const visibleDogs = nearbyDogs.filter(d => !blocked.includes(d.id));

  useEffect(() => {
    if (!radarOn) return;
    const t = setInterval(() => setVis(v => { if (v <= 1) { clearInterval(t); setRadarOn(false); return 45; } return v - 1; }), 60000);
    return () => clearInterval(t);
  }, [radarOn]);

  function updateField(field: keyof PetProfile, val: string) {
    setProfiles(cur => {
      const next = { ...cur, [pet.id]: { ...(cur[pet.id] ?? defaultProfiles[pet.id]), [field]: val } };
      localStorage.setItem("petpal-profiles", JSON.stringify(next));
      return next;
    });
  }
  function setMeet(dogId: string, status: MeetRequestStatus) {
    setMeets(cur => { const next = { ...cur, [dogId]: status }; localStorage.setItem("wufftreff-meets", JSON.stringify(next)); return next; });
  }
  function block(dogId: string) {
    setBlocked(cur => { const next = cur.includes(dogId) ? cur : [...cur, dogId]; localStorage.setItem("wufftreff-blocked", JSON.stringify(next)); return next; });
  }
  function report(dogId: string) {
    setReported(cur => { const next = cur.includes(dogId) ? cur : [...cur, dogId]; localStorage.setItem("wufftreff-reported", JSON.stringify(next)); return next; });
  }
  function ask(prompt?: string) {
    const text = (prompt ?? q).trim();
    if (!text) return;
    setMsgs(m => [...m, { from: "Du", text }, { from: "WuffTreff", text: assistantReplies[m.length % assistantReplies.length] }]);
    setQ(""); setTab("assistant");
  }

  const card: React.CSSProperties = { background: T.surface, borderRadius: T.radiusLg, border: `1px solid ${T.border}`, overflow: "hidden" };
  const pad: React.CSSProperties = { padding: "20px" };
  const eyebrow: React.CSSProperties = { fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: T.textMuted, marginBottom: 2 };
  const h1: React.CSSProperties = { fontFamily: "'DM Sans', 'Helvetica Neue', system-ui, sans-serif", fontSize: 26, fontWeight: 700, letterSpacing: "-0.5px", lineHeight: 1.2, margin: 0, color: T.text };
  const h2: React.CSSProperties = { fontFamily: "'DM Sans', 'Helvetica Neue', system-ui, sans-serif", fontSize: 20, fontWeight: 700, letterSpacing: "-0.3px", margin: 0, color: T.text };

  return (
    <main style={{ minHeight: "100svh", background: T.bg, fontFamily: "'DM Sans','Helvetica Neue',system-ui,sans-serif", color: T.text }}>
      {/* Hidden file input for vaccine scan – no capture attr so iOS shows its native picker safely */}
      <input ref={scanFileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => { const f = e.target.files?.[0]; if (f) handleScanFile(f); e.target.value = ""; }} />
      {/* HEADER */}
      <header style={{ position: "sticky", top: 0, zIndex: 40, background: T.bg + "EE", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderBottom: `1px solid ${T.border}` }}>
        <div style={{ maxWidth: 520, margin: "0 auto", height: 58, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: themeColor, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <PawPrint style={{ width: 17, height: 17, color: "#fff" }} />
            </div>
            <div>
              <div style={{ fontFamily: "'DM Serif Display',Georgia,serif", fontSize: 18, color: T.text, lineHeight: 1.1 }}>WuffTreff</div>
              <div style={{ fontSize: 10, color: T.textMuted, letterSpacing: "0.02em" }}>GassiRadar Demo</div>
            </div>
          </div>
          <button onClick={() => ask("Was soll ich heute bei Milo beachten?")} style={{ ...btn(themeColor), width: "auto", padding: "8px 14px", fontSize: 13 }}>
            <Bot style={{ width: 14, height: 14 }} /> KI fragen
          </button>
        </div>
      </header>

      {/* CONTENT */}
      <div style={{ maxWidth: 520, margin: "0 auto", padding: "18px 14px 96px" }}>

        {/* HOME */}
        {tab === "home" && <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Hero */}
          <div style={{ background: themeGradient, borderRadius: T.radiusLg, padding: "22px", color: "#fff", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -50, right: -50, width: 180, height: 180, borderRadius: "50%", background: "rgba(255,255,255,0.04)" }} />
            <div style={{ position: "absolute", bottom: -20, right: 20, width: 80, height: 80, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />
            <p style={{ ...eyebrow, color: "rgba(255,255,255,0.4)", position: "relative" }}>WuffTreff · GassiRadar</p>
            <h1 style={{ ...h1, color: "#fff", marginTop: 6, fontSize: 22, position: "relative" }}>Finde passende Hunde in deiner Nähe.</h1>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.15)", borderRadius: 20, padding: "4px 12px", marginTop: 8, position: "relative" }}>
              <PetIcon style={{ width: 13, height: 13, color: "#fff" }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: "#fff" }}>Daten für: {pet.name}</span>
            </div>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", marginTop: 6, lineHeight: 1.6, position: "relative" }}>Bevor es beim Gassi zur Überraschung kommt – mit Sicherheitsfunktionen.</p>
            <button onClick={() => setTab("radar")} style={{ ...btn("#fff", themeColor), width: "auto", padding: "10px 16px", fontSize: 13, marginTop: 14, position: "relative" }}>
              <Radar style={{ width: 15, height: 15 }} /> GassiRadar öffnen
            </button>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginTop: 16, position: "relative" }}>
              {vitals.map(v => (
                <div key={v.label} style={{ background: "rgba(255,255,255,0.1)", borderRadius: 12, padding: "11px 10px" }}>
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", marginBottom: 3 }}>{v.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{v.value}</div>
                  <div style={{ fontSize: 11, color: v.ok ? "#D0EFEA" : "#FDDAB0", marginTop: 2, fontWeight: 600 }}>{v.delta}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Pets */}
          <div style={card}>
            <div style={{ ...pad, paddingBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div><p style={eyebrow}>Meine Tiere</p><h2 style={h2}>Profile</h2></div>
                <button style={{ width: 34, height: 34, borderRadius: 10, border: `1px solid ${T.border}`, background: T.surfaceWarm, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                  <Plus style={{ width: 15, height: 15, color: T.textMid }} />
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {pets.map(p => {
                  const I = p.icon; const active = pet.id === p.id;
                  return (
                    <div key={p.id} onClick={() => setPet(p)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px", borderRadius: T.radiusSm, border: `1.5px solid ${active ? p.accent + "88" : T.border}`, background: active ? p.accent + "18" : T.surfaceWarm, cursor: "pointer", textAlign: "left", width: "100%", fontFamily: "inherit", boxSizing: "border-box" }}>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: p.accent + "22", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <I style={{ width: 22, height: 22, color: p.accent }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 15, color: T.text }}>{p.name}</div>
                        <div style={{ fontSize: 12, color: T.textMuted, marginTop: 1 }}>{p.type} · {p.age} · {p.weight}</div>
                        <div style={{ fontSize: 12, color: p.accent, marginTop: 3, fontWeight: 600 }}>{p.status}</div>
                      </div>
                      {active && (
                        <button onClick={e => { e.stopPropagation(); setTab("profile"); }} style={{ width: 32, height: 32, borderRadius: 9, background: p.accent, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
                          <ChevronRight style={{ width: 15, height: 15, color: "#fff" }} />
                        </button>
                      )}
                      {!active && <ChevronRight style={{ width: 15, height: 15, color: T.border, flexShrink: 0 }} />}
                    </div>
                  );
                })}
              </div>
            </div>
            <Div />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)" }}>
              {[["Impfpass", FileText, "health"],["Notfall", Phone, "emergency"],["KI fragen", Bot, "assistant"]].map(([label, Icon, t]) => (
                <button key={label as string} onClick={() => setTab(t as Tab)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "14px 8px", background: "transparent", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
                  {/* @ts-ignore */}
                  <Icon style={{ width: 18, height: 18, color: T.textMid }} />
                  <span style={{ fontSize: 12, color: T.textMid, fontWeight: 500 }}>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Reminders preview */}
          <div style={card}>
            <div style={pad}>
              <div><p style={eyebrow}>Anstehend</p><h2 style={h2}>Erinnerungen</h2></div>
              <Gap h={12} />
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {reminders.slice(0,2).map(([date, title, Icon, petId]) => {
                  const rPet = pets.find(p => p.id === petId);
                  return (
                  <div key={title as string} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 13px", background: rPet ? rPet.accent + "18" : T.surfaceWarm, borderRadius: T.radiusSm, border: `1.5px solid ${rPet ? rPet.accent + "44" : T.border}` }}>
                    <Icon style={{ width: 15, height: 15, color: rPet?.accent ?? T.amber, flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: T.text }}>{title}</div>
                      <div style={{ fontSize: 12, color: T.textMuted }}>{date}</div>
                    </div>
                  </div>
                );})}

              </div>
              <Gap h={10} />
              <button onClick={() => setTab("health")} style={{ ...btn("transparent", T.textMid) }}>Alle anzeigen</button>
            </div>
          </div>
        </div>}

        {/* PROFILE */}
        {tab === "profile" && <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={card}>
            <div style={pad}>
              <button onClick={() => setTab("home")} style={{ display: "flex", alignItems: "center", gap: 6, background: T.surfaceWarm, border: `1px solid ${T.border}`, borderRadius: T.radiusSm, padding: "7px 12px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", color: T.textMid, marginBottom: 18 }}>
                <ArrowLeft style={{ width: 13, height: 13 }} /> Zurück
              </button>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 60, height: 60, borderRadius: 16, background: pet.accent + "22", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <PetIcon style={{ width: 30, height: 30, color: pet.accent }} />
                </div>
                <div>
                  <p style={eyebrow}>Tierprofil</p>
                  <h1 style={h1}>{pet.name}</h1>
                  <p style={{ fontSize: 13, color: T.textMuted, marginTop: 2 }}>{pet.type} · {pet.age} · {pet.weight}</p>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginTop: 14 }}>
                {[["TASSO", prof.tassoNumber||"fehlt"],["Versicherung", prof.insuranceNumber||"fehlt"],["Tierarzt-Nr.", prof.vetCustomerNumber||"fehlt"]].map(([l,v]) => (
                  <div key={l} style={{ background: T.surfaceWarm, borderRadius: T.radiusSm, padding: "9px 10px" }}>
                    <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", color: T.textMuted, textTransform: "uppercase", marginBottom: 3 }}>{l}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: T.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {[
            { icon: FileText, bg: "#E8EDF2", ic: themeColor, eyebrow: "Kennzeichnung", title: "Wichtige Nummern", fields: [
              ["TASSO-Nummer", prof.tassoNumber, "z. B. TASSO-1234-5678", "tassoNumber"],
              ["Mikrochip-Nummer", prof.microchipNumber, "15-stellige Chipnummer", "microchipNumber"],
              ["EU-Heimtierausweis", prof.passportNumber, "Ausweisnummer", "passportNumber"],
            ]},
            { icon: Stethoscope, bg: "#E6F2EE", ic: T.green, eyebrow: "Praxis & Versicherung", title: "Für den Tierarzt", fields: [
              ["Tierarztpraxis", prof.vetPractice, "Name der Praxis", "vetPractice"],
              ["Kundennummer", prof.vetCustomerNumber, "z. B. K-18402", "vetCustomerNumber"],
              ["Versicherung", prof.insuranceProvider, "Versicherer", "insuranceProvider"],
              ["Versicherungsnummer", prof.insuranceNumber, "Policennummer", "insuranceNumber"],
            ]},
            { icon: HeartPulse, bg: "#F5E8E8", ic: T.red, eyebrow: "Medizinische Notizen", title: "Was im Ernstfall zählt", fields: [
              ["Allergien / Unverträglichkeiten", prof.allergies, "Allergien, Reaktionen", "allergies", true],
              ["Medikamente", prof.medications, "Dauermedikation, Dosierung", "medications", true],
              ["Fütterung / Alltag", prof.feedingNotes, "Futter, Routine", "feedingNotes", true],
              ["Notfallnotizen", prof.emergencyNotes, "Hinweise für Tierarzt", "emergencyNotes", true],
            ]},
          ].map(sec => (
            <div key={sec.title} style={card}>
              <div style={pad}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                  <div style={{ width: 38, height: 38, borderRadius: 10, background: sec.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <sec.icon style={{ width: 17, height: 17, color: sec.ic }} />
                  </div>
                  <div><p style={eyebrow}>{sec.eyebrow}</p><h2 style={h2}>{sec.title}</h2></div>
                </div>
                {sec.fields.map(([label, value, placeholder, field, multi]) => (
                  <label key={field as string} style={{ display: "block", marginBottom: 10 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>{label}</span>
                    {multi ? (
                      <textarea value={value as string} onChange={e => updateField(field as keyof PetProfile, e.target.value)} placeholder={placeholder as string} rows={3} style={{ width: "100%", marginTop: 5, padding: "10px 13px", border: `1.5px solid ${T.border}`, borderRadius: T.radiusSm, background: T.surfaceWarm, fontSize: 14, color: T.text, fontFamily: "inherit", outline: "none", boxSizing: "border-box", resize: "vertical", lineHeight: 1.5 }} />
                    ) : (
                      <input value={value as string} onChange={e => updateField(field as keyof PetProfile, e.target.value)} placeholder={placeholder as string} style={{ width: "100%", marginTop: 5, padding: "10px 13px", border: `1.5px solid ${T.border}`, borderRadius: T.radiusSm, background: T.surfaceWarm, fontSize: 14, color: T.text, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />
                    )}
                  </label>
                ))}
              </div>
            </div>
          ))}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <button onClick={() => setTab("health")} style={btn(themeColor)}><Activity style={{ width: 15, height: 15 }} />Gesundheit</button>
            <button onClick={() => setTab("emergency")} style={btn(T.red)}><Phone style={{ width: 15, height: 15 }} />Notfall</button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "11px 13px", background: "#E6F2EE", borderRadius: T.radiusSm }}>
            <Save style={{ width: 13, height: 13, color: T.green, flexShrink: 0 }} />
            <span style={{ fontSize: 13, color: "#2F6B57", fontWeight: 500 }}>Änderungen werden automatisch gespeichert.</span>
          </div>
        </div>}

        {/* RADAR */}
        {tab === "radar" && <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ background: themeGradient, borderRadius: T.radiusLg, padding: "22px", color: "#fff", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -40, right: -40, width: 140, height: 140, borderRadius: "50%", background: "rgba(255,255,255,0.04)" }} />
            <div style={{ display: "flex", alignItems: "flex-start", gap: 14, position: "relative" }}>
              <div style={{ flex: 1 }}>
                <p style={{ ...eyebrow, color: "rgba(255,255,255,0.4)" }}>GassiRadar</p>
                <h1 style={{ ...h1, color: "#fff", marginTop: 5, fontSize: 21 }}>Passende Hunde in deiner Nähe.</h1>
                <p style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", marginTop: 5, lineHeight: 1.6 }}>Bevor es beim Gassi zur Überraschung kommt.</p>
              </div>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Radar style={{ width: 20, height: 20, color: "#fff" }} />
              </div>
            </div>
          </div>

          <div style={card}>
            <div style={pad}>
              <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: "#E8EDF2", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <MapPin style={{ width: 17, height: 17, color: themeColor }} />
                </div>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>Standort nur freiwillig</h3>
                  <p style={{ fontSize: 13, color: T.textMid, marginTop: 4, lineHeight: 1.6 }}>WuffTreff zeigt nur einen groben Bereich. Keine exakte Adresse, keine Live-Verfolgung.</p>
                </div>
              </div>
              <button onClick={() => setRadarOn(r => !r)} style={btn(radarOn ? T.textMid : themeColor)}>
                {radarOn ? <EyeOff style={{ width: 15, height: 15 }} /> : <Navigation style={{ width: 15, height: 15 }} />}
                {radarOn ? "Sichtbarkeit stoppen" : "Grobe Sichtbarkeit aktivieren"}
              </button>
              {radarOn && <>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginTop: 12 }}>
                  {[["Bereich","Rheinwiesen"],["Sichtbar",`${vis} Min`],["In der Nähe",`${visibleDogs.length} Hunde`]].map(([l,v]) => (
                    <div key={l} style={{ background: T.surfaceWarm, borderRadius: T.radiusSm, padding: "9px 10px" }}>
                      <div style={{ fontSize: 10, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600, marginBottom: 3 }}>{l}</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: T.text }}>{v}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}>
                  <button onClick={() => setVis(v => Math.min(v+15,90))} style={btn("transparent", T.textMid)}>+15 Min</button>
                  <button onClick={() => setVis(45)} style={btn("transparent", T.textMid)}>Zurücksetzen</button>
                </div>
              </>}
            </div>
          </div>

          <div style={card}>
            <div style={pad}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div><p style={eyebrow}>Hunde in der Nähe</p><h2 style={h2}>Kompatibilität</h2></div>
                <Pill text="Demo" variant="navy" />
              </div>
              {radarOn ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {visibleDogs.map(dog => (
                    <NearbyDogCard key={dog.id} dog={dog} reported={reported.includes(dog.id)} requestStatus={meets[dog.id]} onBlock={() => block(dog.id)} onReport={() => report(dog.id)} onRequest={() => setMeet(dog.id, "offen")} onSetStatus={s => setMeet(dog.id, s)} />
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "28px 16px", background: T.surfaceWarm, borderRadius: T.radiusSm }}>
                  <MapPin style={{ width: 28, height: 28, color: T.border, margin: "0 auto 10px" }} />
                  <p style={{ fontWeight: 700, fontSize: 15, color: T.textMid }}>Noch nicht sichtbar</p>
                  <p style={{ fontSize: 13, color: T.textMuted, marginTop: 4 }}>Aktiviere die grobe Sichtbarkeit, um passende Hunde zu sehen.</p>
                </div>
              )}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
            {[{I:Shield,t:"Ungefähr",d:"Kein Pin auf deiner Adresse."},{I:Timer,t:"Zeitlimit",d:"Läuft automatisch aus."},{I:Ban,t:"Sicher",d:"Blockieren & Melden direkt erreichbar."}].map(x => (
              <div key={x.t} style={{ ...card, padding: "14px 12px" }}>
                <x.I style={{ width: 17, height: 17, color: themeColor, marginBottom: 6 }} />
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 3 }}>{x.t}</div>
                <div style={{ fontSize: 12, color: T.textMuted, lineHeight: 1.5 }}>{x.d}</div>
              </div>
            ))}
          </div>
        </div>}

        {/* HEALTH */}
        {tab === "health" && <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ ...card, background: themeGradient, border: "none" }}>
            <div style={pad}>
              <p style={{ ...eyebrow, color: "rgba(255,255,255,0.75)" }}>Gesundheitsübersicht</p>
              <h1 style={{ ...h1, color: "#fff" }}>{pet.name}</h1>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginTop: 14 }}>
                {vitals.map(v => (
                  <div key={v.label} style={{ background: "rgba(255,255,255,0.18)", borderRadius: T.radiusSm, padding: "11px" }}>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.75)", marginBottom: 3 }}>{v.label}</div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: "#fff" }}>{v.value}</div>
                    <div style={{ fontSize: 11, color: v.ok ? "#A7F3D0" : "#FDE68A", marginTop: 2, fontWeight: 600 }}>{v.delta}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div style={card}>
            <div style={pad}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div><p style={eyebrow}>Heute offen</p><h2 style={h2}>Erinnerungen</h2></div>
                <div style={{ padding: "4px 12px", borderRadius: 100, background: pct===100?"#E6F2EE":T.surfaceWarm, color: pct===100?T.green:T.textMid, fontSize: 13, fontWeight: 700 }}>{pct}%</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {reminders.map(([date, title, Icon, petId]) => {
                  const done = checked.includes(title as string);
                  const rPet2 = pets.find(p => p.id === petId);
                  const reminderAccent = rPet2?.accent ?? T.amber;
                  return (
                    <button key={title as string} onClick={() => setChecked(c => c.includes(title as string) ? c.filter(i=>i!==title) : [...c, title as string])} style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px", borderRadius: T.radiusSm, border: `1.5px solid ${done ? reminderAccent+"66" : reminderAccent+"44"}`, background: done ? reminderAccent+"22" : reminderAccent+"10", cursor: "pointer", textAlign: "left", width: "100%", fontFamily: "inherit" }}>
                      <div style={{ width: 34, height: 34, borderRadius: 9, background: done?T.green:T.surfaceWarm, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        {done ? <Check style={{ width: 15, height: 15, color: "#fff" }} /> : <Icon style={{ width: 15, height: 15, color: reminderAccent }} />}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: done?T.textMid:T.text, textDecoration: done?"line-through":"none" }}>{title}</div>
                        <div style={{ fontSize: 12, color: T.textMuted, marginTop: 1 }}>{date}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          {/* Medikamentenplan */}
          <div style={card}>
            <div style={pad}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div>
                  <p style={eyebrow}>Medikamente</p>
                  <h2 style={h2}>Tagesplan</h2>
                </div>
                <button onClick={() => setShowAddMed(true)} style={{ width: 34, height: 34, borderRadius: 10, border: `1px solid ${T.border}`, background: T.surfaceWarm, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                  <Plus style={{ width: 15, height: 15, color: T.textMid }} />
                </button>
              </div>
              {meds.filter(m => m.petId === pet.id).length === 0 ? (
                <div style={{ textAlign: "center", padding: "20px", background: T.surfaceWarm, borderRadius: T.radiusSm }}>
                  <p style={{ fontSize: 14, color: T.textMuted }}>Noch keine Medikamente eingetragen</p>
                  <button onClick={() => setShowAddMed(true)} style={{ ...btn(themeColor), width: "auto", padding: "8px 16px", fontSize: 13, marginTop: 10 }}>
                    <Plus style={{ width: 13, height: 13 }} /> Medikament hinzufügen
                  </button>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {meds.filter(m => m.petId === pet.id).map(m => {
                    const today = new Date().toISOString().split("T")[0];
                    const expired = m.endDate && m.endDate < today;
                    const allGiven = m.times.every(t => m.givenSlots.includes(`${today}_${t}`));
                    return (
                      <div key={m.id} style={{ borderRadius: T.radiusSm, border: `1.5px solid ${allGiven ? pet.accent + "66" : T.border}`, background: allGiven ? pet.accent + "08" : T.surface, overflow: "hidden", opacity: expired ? 0.5 : 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 13px 8px" }}>
                          <div style={{ width: 36, height: 36, borderRadius: 10, background: pet.accent + "22", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <Bell style={{ width: 15, height: 15, color: pet.accent }} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 14, fontWeight: 700, color: T.text }}>{m.name}</div>
                            <div style={{ fontSize: 12, color: T.textMuted, marginTop: 1 }}>{m.dosage}{m.endDate ? ` · bis ${new Date(m.endDate).toLocaleDateString("de-DE", { day: "2-digit", month: "short" })}` : ""}</div>
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: 8, padding: "4px 13px 12px", flexWrap: "wrap" }}>
                          {m.times.map(t => {
                            const slot = `${today}_${t}`;
                            const done = m.givenSlots.includes(slot);
                            return (
                              <button key={t} onClick={() => toggleMedSlot(m.id, t)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 20, border: `1.5px solid ${done ? pet.accent : T.border}`, background: done ? pet.accent : T.surfaceWarm, cursor: "pointer", fontFamily: "inherit" }}>
                                {done ? <Check style={{ width: 12, height: 12, color: "#fff" }} /> : <Bell style={{ width: 12, height: 12, color: T.textMuted }} />}
                                <span style={{ fontSize: 13, fontWeight: 700, color: done ? "#fff" : T.textMid }}>{t} Uhr</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
          {/* Impfpass */}
          <div style={card}>
            <div style={pad}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div>
                  <p style={eyebrow}>Gesundheit</p>
                  <h2 style={h2}>Impfpass</h2>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => { setScanStep("photo"); setShowAddVaccine(true); }} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 20, border: `1.5px solid ${themeColor}44`, background: themeColor + "12", cursor: "pointer", fontFamily: "inherit" }}>
                    <Camera style={{ width: 13, height: 13, color: themeColor }} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: themeColor }}>Scannen</span>
                  </button>
                  <button onClick={() => { setNewVaccine(blankVaccine()); setShowAddVaccine(true); setScanStep("idle"); }} style={{ width: 34, height: 34, borderRadius: 10, border: `1px solid ${T.border}`, background: T.surfaceWarm, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                    <Plus style={{ width: 15, height: 15, color: T.textMid }} />
                  </button>
                </div>
              </div>
              {vaccines.filter(v => v.petId === pet.id).length === 0 ? (
                <div style={{ textAlign: "center", padding: "20px", background: T.surfaceWarm, borderRadius: T.radiusSm }}>
                  <Syringe style={{ width: 28, height: 28, color: T.textMuted, margin: "0 auto 8px" }} />
                  <p style={{ fontSize: 14, color: T.textMuted }}>Noch keine Impfungen eingetragen</p>
                  <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 10 }}>
                    <button onClick={() => { setScanStep("photo"); setShowAddVaccine(true); }} style={{ ...btn(themeColor), width: "auto", padding: "8px 14px", fontSize: 13 }}>
                      <Camera style={{ width: 13, height: 13 }} /> Impfpass scannen
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {vaccines.filter(v => v.petId === pet.id).map(v => {
                    const today = new Date().toISOString().split("T")[0];
                    const overdue = v.nextDue && v.nextDue < today;
                    const soon = v.nextDue && !overdue && new Date(v.nextDue).getTime() - Date.now() < 30 * 24 * 60 * 60 * 1000;
                    const statusColor = overdue ? T.red : soon ? T.amber : T.green;
                    const statusText = overdue ? "Überfällig" : soon ? "Bald fällig" : "Aktuell";
                    return (
                      <div key={v.id} style={{ borderRadius: T.radiusSm, border: `1.5px solid ${overdue ? T.red + "44" : T.border}`, background: overdue ? "#FFF0F3" : T.surface, padding: "12px 13px" }}>
                        <div style={{ display: "flex", alignItems: "flex-start", gap: 11 }}>
                          <div style={{ width: 36, height: 36, borderRadius: 10, background: themeColor + "18", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                            <Syringe style={{ width: 15, height: 15, color: themeColor }} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 14, fontWeight: 700, color: T.text, lineHeight: 1.3 }}>{v.name}</div>
                            <div style={{ fontSize: 12, color: T.textMuted, marginTop: 3 }}>
                              {new Date(v.date).toLocaleDateString("de-DE", { day: "2-digit", month: "short", year: "numeric" })}
                              {v.vet ? ` · ${v.vet}` : ""}
                            </div>
                            {v.nextDue && (
                              <div style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 5, padding: "2px 8px", borderRadius: 20, background: statusColor + "18" }}>
                                <div style={{ width: 6, height: 6, borderRadius: "50%", background: statusColor }} />
                                <span style={{ fontSize: 11, fontWeight: 700, color: statusColor }}>
                                  {statusText} · Nächste: {new Date(v.nextDue).toLocaleDateString("de-DE", { day: "2-digit", month: "short", year: "numeric" })}
                                </span>
                              </div>
                            )}
                          </div>
                          <button onClick={() => deleteVaccine(v.id)} style={{ width: 28, height: 28, borderRadius: 8, border: "none", background: T.surfaceWarm, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
                            <Trash2 style={{ width: 12, height: 12, color: T.textMuted }} />
                          </button>
                        </div>
                        {v.batch && <div style={{ fontSize: 11, color: T.textMuted, marginTop: 6, paddingLeft: 47 }}>Charge: {v.batch}</div>}
                        {v.notes && <div style={{ fontSize: 12, color: T.textMid, marginTop: 4, paddingLeft: 47, fontStyle: "italic" }}>{v.notes}</div>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>}

        {/* ASSISTANT */}
        {tab === "assistant" && <div style={card}>
          <div style={pad}>
            <p style={eyebrow}>KI-Demo</p>
            <h1 style={{ ...h1, marginBottom: 18 }}>WuffTreff Assistent</h1>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 18, maxHeight: "42svh", overflowY: "auto" }}>
              {msgs.map((m, i) => (
                <div key={i} style={{ display: "flex", justifyContent: m.from==="Du"?"flex-end":"flex-start" }}>
                  <div style={{ maxWidth: "80%", padding: "11px 14px", borderRadius: m.from==="Du"?"16px 16px 4px 16px":"16px 16px 16px 4px", background: m.from==="Du"?themeColor:T.surfaceWarm, color: m.from==="Du"?"#fff":T.text, fontSize: 14, lineHeight: 1.6 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, opacity: 0.5, marginBottom: 3, letterSpacing: "0.08em", textTransform: "uppercase" }}>{m.from}</div>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")ask();}} placeholder="Symptom oder Frage eingeben..." style={{ flex: 1, minWidth: 0, padding: "12px 14px", border: `1.5px solid ${T.border}`, borderRadius: T.radiusSm, background: T.surfaceWarm, fontSize: 14, color: T.text, outline: "none", fontFamily: "inherit" }} />
              <button onClick={()=>ask()} style={{ width: 46, height: 46, borderRadius: T.radiusSm, background: themeColor, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
                <Send style={{ width: 17, height: 17, color: "#fff" }} />
              </button>
            </div>
          </div>
        </div>}

        {/* CALENDAR */}
        {tab === "calendar" && (() => {
          const year = calMonth.getFullYear();
          const month = calMonth.getMonth();
          const monthName = calMonth.toLocaleString("de-DE", { month: "long", year: "numeric" });
          const firstDay = new Date(year, month, 1).getDay();
          const daysInMonth = new Date(year, month + 1, 0).getDate();
          const startOffset = firstDay === 0 ? 6 : firstDay - 1;
          const today = new Date();
          const cells: (number | null)[] = [...Array(startOffset).fill(null), ...Array.from({length: daysInMonth}, (_, i) => i + 1)];
          while (cells.length % 7 !== 0) cells.push(null);

          return (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ background: themeGradient, borderRadius: T.radiusLg, padding: "20px", color: "#fff" }}>
                <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(255,255,255,0.5)", marginBottom: 4 }}>Termine</p>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <h1 style={{ ...h1, color: "#fff", fontSize: 22 }}>{monthName}</h1>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => setShowAddEvent(true)} style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(255,255,255,0.25)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                      <Plus style={{ width: 16, height: 16, color: "#fff" }} />
                    </button>
                    <button onClick={() => setCalMonth(new Date(year, month - 1, 1))} style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(255,255,255,0.15)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                      <ChevronLeft style={{ width: 16, height: 16, color: "#fff" }} />
                    </button>
                    <button onClick={() => setCalMonth(new Date(year, month + 1, 1))} style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(255,255,255,0.15)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                      <ChevronRight style={{ width: 16, height: 16, color: "#fff" }} />
                    </button>
                  </div>
                </div>
              </div>

              <div style={{ background: T.surface, borderRadius: T.radiusLg, border: `1px solid ${T.border}`, overflow: "hidden" }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", borderBottom: `1px solid ${T.border}` }}>
                  {["Mo","Di","Mi","Do","Fr","Sa","So"].map(d => (
                    <div key={d} style={{ textAlign: "center", padding: "10px 0", fontSize: 11, fontWeight: 700, color: T.textMuted }}>{d}</div>
                  ))}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)" }}>
                  {cells.map((day, i) => {
                    if (!day) return <div key={i} />;
                    const dateStr = `${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
                    const dayEvents = events.filter(e => e.date === dateStr);
                    const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
                    return (
                      <div key={i} style={{ padding: "6px 4px", minHeight: 52, borderBottom: `1px solid ${T.border}`, position: "relative" }}>
                        <div style={{ width: 26, height: 26, borderRadius: "50%", background: isToday ? themeColor : "transparent", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 3px" }}>
                          <span style={{ fontSize: 13, fontWeight: isToday ? 700 : 400, color: isToday ? "#fff" : T.text }}>{day}</span>
                        </div>
                        {dayEvents.map((e, ei) => {
                          const evPet = pets.find(p => p.id === e.petId);
                          return <div key={ei} style={{ height: 5, borderRadius: 3, background: evPet?.accent ?? T.amber, marginBottom: 2 }} />;
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ background: T.surface, borderRadius: T.radiusLg, border: `1px solid ${T.border}`, overflow: "hidden" }}>
                <div style={{ padding: "16px 16px 10px" }}>
                  <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: T.textMuted, marginBottom: 4 }}>Anstehend</p>
                  <h2 style={{ ...h2, fontSize: 18 }}>Alle Termine</h2>
                </div>
                {events.sort((a,b) => a.date.localeCompare(b.date)).map((e, i) => {
                  const evPet = pets.find(p => p.id === e.petId);
                  const d = new Date(e.date);
                  const dateLabel = d.toLocaleDateString("de-DE", { day: "2-digit", month: "short" });
                  return (
                    <div key={i}>
                      {i > 0 && <div style={{ height: 1, background: T.border }} />}
                      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 16px" }}>
                        <div style={{ width: 42, height: 42, borderRadius: 11, background: evPet ? evPet.accent + "22" : T.surfaceWarm, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <CalendarDays style={{ width: 18, height: 18, color: evPet?.accent ?? T.amber }} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 14, fontWeight: 600, color: T.text }}>{e.title}</div>
                          <div style={{ fontSize: 12, color: T.textMuted, marginTop: 2 }}>{e.type} · {dateLabel}{(e as any).time ? ` · ${(e as any).time} Uhr` : ""}</div>
                        </div>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: evPet?.accent ?? T.amber, flexShrink: 0 }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* EMERGENCY */}
        {tab === "emergency" && <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ background: "linear-gradient(145deg, #F43F5E 0%, #E11D48 100%)", borderRadius: T.radiusLg, padding: "22px", color: "#fff", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -30, right: -30, width: 100, height: 100, borderRadius: "50%", background: "rgba(255,100,100,0.07)" }} />
            <Phone style={{ width: 26, height: 26, color: "#F0A0A0", position: "relative" }} />
            <h1 style={{ ...h1, color: "#fff", marginTop: 10, position: "relative" }}>Notfallmodus</h1>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", marginTop: 5, position: "relative" }}>Schnelle Übersicht für Tierarzt, Giftnotruf und wichtige Daten.</p>
          </div>
          <div style={card}>
            <div style={{ padding: "4px 0" }}>
              {([["Tierarztpraxis", prof.vetPractice||"Noch nicht eingetragen", Stethoscope],["Tierarzt-Kundennummer", prof.vetCustomerNumber||"Noch nicht eingetragen", FileText],["Versicherungsnummer", prof.insuranceNumber||"Noch nicht eingetragen", Shield],["TASSO-Nummer", prof.tassoNumber||"Noch nicht eingetragen", PawPrint],["Mikrochip", prof.microchipNumber||"Noch nicht eingetragen", HeartPulse],["Notfallnotiz", prof.emergencyNotes||"Noch nicht eingetragen", Phone]] as [string,string,IconComponent][]).map(([title, detail, Icon], idx, arr) => (
                <div key={title}>
                  <button style={{ display: "flex", alignItems: "center", gap: 13, padding: "14px 18px", width: "100%", border: "none", background: "transparent", cursor: "pointer", textAlign: "left", fontFamily: "inherit" }}>
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: "#F5E8E8", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Icon style={{ width: 16, height: 16, color: T.red }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: T.text }}>{title}</div>
                      <div style={{ fontSize: 13, color: T.textMuted, marginTop: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{detail}</div>
                    </div>
                    <ChevronRight style={{ width: 14, height: 14, color: T.border, flexShrink: 0 }} />
                  </button>
                  {idx < arr.length - 1 && <Div />}
                </div>
              ))}
            </div>
          </div>
          <button onClick={() => setTab("profile")} style={btn("transparent", T.textMid)}><Zap style={{ width: 15, height: 15 }} />Profildaten bearbeiten</button>
        </div>}

      </div>

      {/* ADD MED MODAL */}
      {/* === IMPFPASS SCAN / ADD MODAL === */}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes scanline{0%,100%{top:8%}50%{top:88%}}`}</style>
      {showAddVaccine && (
        <div style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "flex-end" }} onClick={() => { setShowAddVaccine(false); setScanStep("idle"); setVaccinePhoto(null); setScanResults([]); setScanError(null); }}>
          <div style={{ background: T.surface, borderRadius: "24px 24px 0 0", padding: "24px 20px 40px", width: "100%", maxWidth: 520, margin: "0 auto", boxSizing: "border-box", maxHeight: "92svh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
            <div style={{ width: 40, height: 4, borderRadius: 2, background: T.border, margin: "0 auto 20px" }} />

            {/* Step: API KEY SETUP */}
            {scanStep === "apikey" && (
              <>
                <h2 style={{ ...h2, marginBottom: 6 }}>KI-Erkennung einrichten</h2>
                <p style={{ fontSize: 13, color: T.textMuted, marginBottom: 18, lineHeight: 1.6 }}>Für die automatische Impfpass-Erkennung wird ein Anthropic API-Schlüssel benötigt. Einmalig eingeben — wird sicher gespeichert.</p>
                <div style={{ background: themeColor + "10", border: `1px solid ${themeColor}30`, borderRadius: T.radiusSm, padding: "12px 14px", marginBottom: 16 }}>
                  <p style={{ fontSize: 12, fontWeight: 700, color: themeColor, marginBottom: 4 }}>So bekommst du einen API-Schlüssel:</p>
                  <p style={{ fontSize: 12, color: T.textMid, lineHeight: 1.6 }}>1. Gehe zu <span style={{ fontWeight: 700 }}>console.anthropic.com</span>{"\n"}2. Konto erstellen (kostenlos){"\n"}3. API Keys → Create Key{"\n"}4. Schlüssel hier einfügen</p>
                </div>
                <label style={{ display: "block", marginBottom: 16 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>API-Schlüssel (beginnt mit sk-ant-...)</span>
                  <input value={apiKeyInput} onChange={e => setApiKeyInput(e.target.value)} placeholder="sk-ant-api03-..." style={{ width: "100%", marginTop: 6, padding: "11px 13px", border: `1.5px solid ${T.border}`, borderRadius: T.radiusSm, fontSize: 13, color: T.text, fontFamily: "inherit", outline: "none", boxSizing: "border-box", background: T.surfaceWarm }} />
                </label>
                <button onClick={() => { if (!apiKeyInput.trim()) return; const k = apiKeyInput.trim(); setClaudeApiKey(k); localStorage.setItem("wufftreff-claude-key", k); setApiKeyInput(""); setScanStep("photo"); }} style={btn(themeColor)} disabled={!apiKeyInput.trim()}>
                  <Check style={{ width: 15, height: 15 }} /> Speichern & weiter
                </button>
                <button onClick={() => { setScanStep("idle"); setNewVaccine(blankVaccine()); }} style={{ ...btn("transparent", T.textMid), marginTop: 8 }}>Manuell eingeben</button>
              </>
            )}

            {/* Step: PHOTO CAPTURE */}
            {scanStep === "photo" && (
              <>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
                  <h2 style={h2}>Impfpass scannen</h2>
                  <button onClick={() => setScanStep("idle")} style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${T.border}`, background: T.surfaceWarm, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                    <X style={{ width: 14, height: 14, color: T.textMid }} />
                  </button>
                </div>
                <div style={{ background: T.surfaceWarm, borderRadius: T.radiusSm, padding: "24px", textAlign: "center", marginBottom: 16 }}>
                  <div style={{ width: 64, height: 64, borderRadius: 16, background: themeColor + "18", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                    <Camera style={{ width: 28, height: 28, color: themeColor }} />
                  </div>
                  <p style={{ fontSize: 15, fontWeight: 600, color: T.text, marginBottom: 6 }}>Foto vom Impfpass aufnehmen</p>
                  <p style={{ fontSize: 13, color: T.textMuted, lineHeight: 1.5 }}>Die KI erkennt automatisch alle Impfeinträge, Daten und Chargennummern.</p>
                </div>
                <button onClick={triggerFilePicker} style={{ ...btn(themeColor), justifyContent: "center" }}>
                  <Camera style={{ width: 16, height: 16 }} /> Foto aufnehmen / auswählen
                </button>
                <button onClick={() => { setScanStep("idle"); setNewVaccine(blankVaccine()); }} style={{ ...btn("transparent", T.textMid), marginTop: 10 }}>Manuell eingeben</button>
                <button onClick={() => { setClaudeApiKey(""); localStorage.removeItem("wufftreff-claude-key"); setScanStep("apikey"); }} style={{ ...btn("transparent", T.textMuted), marginTop: 4, fontSize: 12 }}>API-Schlüssel ändern</button>
              </>
            )}

            {/* Step: SCANNING ANIMATION */}
            {scanStep === "scanning" && vaccinePhoto && (
              <>
                <h2 style={{ ...h2, marginBottom: 16 }}>KI analysiert …</h2>
                <div style={{ position: "relative", borderRadius: T.radiusSm, overflow: "hidden", marginBottom: 12 }}>
                  <img src={vaccinePhoto} alt="Impfpass" style={{ width: "100%", display: "block", maxHeight: 240, objectFit: "cover" }} />
                  <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
                    <div style={{ width: 48, height: 48, borderRadius: "50%", border: `4px solid ${themeColor}`, borderTopColor: "transparent", animation: "spin 0.9s linear infinite" }} />
                    <span style={{ color: "#fff", fontSize: 14, fontWeight: 600 }}>Lese Impfeinträge …</span>
                  </div>
                  <div style={{ position: "absolute", left: 0, right: 0, height: 3, background: `linear-gradient(90deg, transparent, ${themeColor}, transparent)`, top: "50%", animation: "scanline 1.4s ease-in-out infinite" }} />
                </div>
                <p style={{ fontSize: 12, color: T.textMuted, textAlign: "center" }}>Claude KI verarbeitet das Bild …</p>
              </>
            )}

            {/* Step: RESULTS — multiple vaccines found */}
            {scanStep === "results" && (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                  {vaccinePhoto && <img src={vaccinePhoto} alt="" style={{ width: 48, height: 48, borderRadius: 10, objectFit: "cover", border: `2px solid ${T.border}`, flexShrink: 0 }} />}
                  <div>
                    <h2 style={{ ...h2, marginBottom: 2 }}>Erkannte Impfungen</h2>
                    <p style={{ fontSize: 12, color: T.green, fontWeight: 600 }}>✓ {scanResults.length} Eintrag{scanResults.length !== 1 ? "e" : ""} gefunden — bitte prüfen</p>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
                  {scanResults.map((v, i) => (
                    <div key={i} style={{ background: T.surfaceWarm, borderRadius: T.radiusSm, padding: "12px 13px", border: `1.5px solid ${themeColor}22` }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                        <input value={v.name} onChange={e => setScanResults(r => r.map((x, j) => j === i ? {...x, name: e.target.value} : x))} style={{ flex: 1, border: "none", background: "transparent", fontSize: 14, fontWeight: 700, color: T.text, fontFamily: "inherit", outline: "none" }} />
                        <button onClick={() => setScanResults(r => r.filter((_, j) => j !== i))} style={{ width: 26, height: 26, borderRadius: 7, border: "none", background: T.border, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
                          <X style={{ width: 11, height: 11, color: T.textMuted }} />
                        </button>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                        <div><span style={{ fontSize: 10, color: T.textMuted, fontWeight: 600, textTransform: "uppercase" }}>Datum</span><br/><input value={v.date} onChange={e => setScanResults(r => r.map((x, j) => j === i ? {...x, date: e.target.value} : x))} type="date" style={{ width: "100%", border: `1px solid ${T.border}`, borderRadius: 8, padding: "5px 7px", fontSize: 12, color: T.text, fontFamily: "inherit", outline: "none", background: T.surface, boxSizing: "border-box" }} /></div>
                        <div><span style={{ fontSize: 10, color: T.textMuted, fontWeight: 600, textTransform: "uppercase" }}>Nächste</span><br/><input value={v.nextDue} onChange={e => setScanResults(r => r.map((x, j) => j === i ? {...x, nextDue: e.target.value} : x))} type="date" style={{ width: "100%", border: `1px solid ${T.border}`, borderRadius: 8, padding: "5px 7px", fontSize: 12, color: T.text, fontFamily: "inherit", outline: "none", background: T.surface, boxSizing: "border-box" }} /></div>
                        <div><span style={{ fontSize: 10, color: T.textMuted, fontWeight: 600, textTransform: "uppercase" }}>Tierarzt</span><br/><input value={v.vet} onChange={e => setScanResults(r => r.map((x, j) => j === i ? {...x, vet: e.target.value} : x))} style={{ width: "100%", border: `1px solid ${T.border}`, borderRadius: 8, padding: "5px 7px", fontSize: 12, color: T.text, fontFamily: "inherit", outline: "none", background: T.surface, boxSizing: "border-box" }} /></div>
                        <div><span style={{ fontSize: 10, color: T.textMuted, fontWeight: 600, textTransform: "uppercase" }}>Charge</span><br/><input value={v.batch} onChange={e => setScanResults(r => r.map((x, j) => j === i ? {...x, batch: e.target.value} : x))} style={{ width: "100%", border: `1px solid ${T.border}`, borderRadius: 8, padding: "5px 7px", fontSize: 12, color: T.text, fontFamily: "inherit", outline: "none", background: T.surface, boxSizing: "border-box" }} /></div>
                      </div>
                    </div>
                  ))}
                </div>
                <button onClick={saveAllScanResults} style={btn(themeColor)}>
                  <Check style={{ width: 15, height: 15 }} /> Alle {scanResults.length} Impfung{scanResults.length !== 1 ? "en" : ""} speichern
                </button>
                <button onClick={triggerFilePicker} style={{ ...btn("transparent", T.textMid), marginTop: 8 }}>
                  <ScanLine style={{ width: 14, height: 14 }} /> Neues Foto
                </button>
              </>
            )}

            {/* Step: MANUAL / ERROR FALLBACK */}
            {(scanStep === "confirm" || scanStep === "idle") && (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                  {vaccinePhoto && <img src={vaccinePhoto} alt="" style={{ width: 48, height: 48, borderRadius: 10, objectFit: "cover", border: `2px solid ${T.border}`, flexShrink: 0 }} />}
                  <div>
                    <h2 style={{ ...h2, marginBottom: 2 }}>{scanStep === "confirm" ? "Manuell anpassen" : "Neue Impfung"}</h2>
                    {scanError && <p style={{ fontSize: 12, color: T.red, fontWeight: 600 }}>⚠ {scanError}</p>}
                  </div>
                </div>
                <label style={{ display: "block", marginBottom: 12 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>Impfstoff *</span>
                  <input value={newVaccine.name} onChange={e => setNewVaccine(v => ({...v, name: e.target.value}))} placeholder="z.B. Tollwut, DHPPi, Leukose …" style={{ width: "100%", marginTop: 5, padding: "11px 13px", border: `1.5px solid ${T.border}`, borderRadius: T.radiusSm, fontSize: 14, color: T.text, fontFamily: "inherit", outline: "none", boxSizing: "border-box", background: T.surfaceWarm }} />
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                  <label style={{ display: "block" }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>Impfdatum</span>
                    <input type="date" value={newVaccine.date} onChange={e => setNewVaccine(v => ({...v, date: e.target.value}))} style={{ width: "100%", marginTop: 5, padding: "11px 13px", border: `1.5px solid ${T.border}`, borderRadius: T.radiusSm, fontSize: 14, color: T.text, fontFamily: "inherit", outline: "none", boxSizing: "border-box", background: T.surfaceWarm }} />
                  </label>
                  <label style={{ display: "block" }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>Nächste Fälligkeit</span>
                    <input type="date" value={newVaccine.nextDue} onChange={e => setNewVaccine(v => ({...v, nextDue: e.target.value}))} style={{ width: "100%", marginTop: 5, padding: "11px 13px", border: `1.5px solid ${T.border}`, borderRadius: T.radiusSm, fontSize: 14, color: T.text, fontFamily: "inherit", outline: "none", boxSizing: "border-box", background: T.surfaceWarm }} />
                  </label>
                </div>
                <label style={{ display: "block", marginBottom: 12 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>Tierarzt</span>
                  <input value={newVaccine.vet} onChange={e => setNewVaccine(v => ({...v, vet: e.target.value}))} placeholder="z.B. Dr. Müller" style={{ width: "100%", marginTop: 5, padding: "11px 13px", border: `1.5px solid ${T.border}`, borderRadius: T.radiusSm, fontSize: 14, color: T.text, fontFamily: "inherit", outline: "none", boxSizing: "border-box", background: T.surfaceWarm }} />
                </label>
                <label style={{ display: "block", marginBottom: 12 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>Chargennummer</span>
                  <input value={newVaccine.batch} onChange={e => setNewVaccine(v => ({...v, batch: e.target.value}))} placeholder="z.B. A4H21B" style={{ width: "100%", marginTop: 5, padding: "11px 13px", border: `1.5px solid ${T.border}`, borderRadius: T.radiusSm, fontSize: 14, color: T.text, fontFamily: "inherit", outline: "none", boxSizing: "border-box", background: T.surfaceWarm }} />
                </label>
                <label style={{ display: "block", marginBottom: 18 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>Notiz (optional)</span>
                  <input value={newVaccine.notes} onChange={e => setNewVaccine(v => ({...v, notes: e.target.value}))} placeholder="z.B. 3 Jahre gültig" style={{ width: "100%", marginTop: 5, padding: "11px 13px", border: `1.5px solid ${T.border}`, borderRadius: T.radiusSm, fontSize: 14, color: T.text, fontFamily: "inherit", outline: "none", boxSizing: "border-box", background: T.surfaceWarm }} />
                </label>
                <button onClick={saveVaccine} style={btn(themeColor)}>
                  <Check style={{ width: 15, height: 15 }} /> Impfung speichern
                </button>
                <button onClick={triggerFilePicker} style={{ ...btn("transparent", T.textMid), marginTop: 8 }}>
                  <ScanLine style={{ width: 14, height: 14 }} /> Nochmal scannen
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {showAddMed && (
        <div style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "flex-end" }} onClick={() => setShowAddMed(false)}>
          <div style={{ background: T.surface, borderRadius: "24px 24px 0 0", padding: "24px 20px 40px", width: "100%", maxWidth: 520, margin: "0 auto", boxSizing: "border-box" }} onClick={e => e.stopPropagation()}>
            <div style={{ width: 40, height: 4, borderRadius: 2, background: T.border, margin: "0 auto 20px" }} />
            <h2 style={{ ...h2, marginBottom: 20 }}>Neues Medikament</h2>

            <label style={{ display: "block", marginBottom: 14 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>Name</span>
              <input value={newMed.name} onChange={e => setNewMed(n => ({...n, name: e.target.value}))} placeholder="z.B. Zeckenschutz, Antibiotikum..." style={{ width: "100%", marginTop: 6, padding: "11px 13px", border: `1.5px solid ${T.border}`, borderRadius: T.radiusSm, fontSize: 14, color: T.text, fontFamily: "inherit", outline: "none", boxSizing: "border-box", background: T.surfaceWarm }} />
            </label>

            <label style={{ display: "block", marginBottom: 14 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>Dosierung</span>
              <input value={newMed.dosage} onChange={e => setNewMed(n => ({...n, dosage: e.target.value}))} placeholder="z.B. 1 Tablette, 2 Tropfen..." style={{ width: "100%", marginTop: 6, padding: "11px 13px", border: `1.5px solid ${T.border}`, borderRadius: T.radiusSm, fontSize: 14, color: T.text, fontFamily: "inherit", outline: "none", boxSizing: "border-box", background: T.surfaceWarm }} />
            </label>

            <label style={{ display: "block", marginBottom: 14 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>Uhrzeiten</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
                {newMed.times.map((t, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <input type="time" value={t} onChange={e => setNewMed(n => ({ ...n, times: n.times.map((x, j) => j === i ? e.target.value : x) }))} style={{ padding: "9px 10px", border: `1.5px solid ${T.border}`, borderRadius: T.radiusSm, fontSize: 13, color: T.text, fontFamily: "inherit", outline: "none", background: T.surfaceWarm }} />
                    {newMed.times.length > 1 && (
                      <button onClick={() => setNewMed(n => ({ ...n, times: n.times.filter((_, j) => j !== i) }))} style={{ width: 28, height: 28, borderRadius: 8, background: "#FEE2E2", border: "none", color: T.red, cursor: "pointer", fontWeight: 700, fontSize: 16 }}>×</button>
                    )}
                  </div>
                ))}
                <button onClick={() => setNewMed(n => ({ ...n, times: [...n.times, "12:00"] }))} style={{ padding: "9px 14px", borderRadius: T.radiusSm, border: `1.5px dashed ${T.border}`, background: "transparent", fontSize: 13, color: T.textMid, cursor: "pointer", fontFamily: "inherit", fontWeight: 600 }}>+ Zeit</button>
              </div>
            </label>

            <label style={{ display: "block", marginBottom: 14 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>Enddatum</span>
              <input type="date" value={newMed.endDate} onChange={e => setNewMed(n => ({...n, endDate: e.target.value}))} style={{ width: "100%", marginTop: 6, padding: "11px 10px", border: `1.5px solid ${T.border}`, borderRadius: T.radiusSm, fontSize: 13, color: T.text, fontFamily: "inherit", outline: "none", boxSizing: "border-box", background: T.surfaceWarm }} />
            </label>

            <label style={{ display: "block", marginBottom: 20 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>Tier</span>
              <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                {pets.map(p => (
                  <button key={p.id} onClick={() => setNewMed(n => ({...n, petId: p.id}))} style={{ flex: 1, padding: "10px", borderRadius: T.radiusSm, border: `2px solid ${newMed.petId === p.id ? p.accent : T.border}`, background: newMed.petId === p.id ? p.accent + "18" : T.surfaceWarm, cursor: "pointer", fontFamily: "inherit", fontWeight: 700, fontSize: 14, color: newMed.petId === p.id ? p.accent : T.textMid }}>
                    {p.name}
                  </button>
                ))}
              </div>
            </label>

            <button onClick={addMed} style={{ ...btn(themeColor), width: "100%" }}>
              <Plus style={{ width: 15, height: 15 }} /> Medikament speichern
            </button>
          </div>
        </div>
      )}

      {/* ADD EVENT MODAL */}
      {showAddEvent && (
        <div style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "flex-end" }} onClick={() => setShowAddEvent(false)}>
          <div style={{ background: T.surface, borderRadius: "24px 24px 0 0", padding: "24px 20px 40px", width: "100%", maxWidth: 520, margin: "0 auto", boxSizing: "border-box" }} onClick={e => e.stopPropagation()}>
            <div style={{ width: 40, height: 4, borderRadius: 2, background: T.border, margin: "0 auto 20px" }} />
            <h2 style={{ ...h2, marginBottom: 20 }}>Neuer Termin</h2>

            <label style={{ display: "block", marginBottom: 14 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>Titel</span>
              <input value={newEvent.title} onChange={e => setNewEvent(n => ({...n, title: e.target.value}))} placeholder="z.B. Impfung, Tierarzt..." style={{ width: "100%", marginTop: 6, padding: "11px 13px", border: `1.5px solid ${T.border}`, borderRadius: T.radiusSm, fontSize: 14, color: T.text, fontFamily: "inherit", outline: "none", boxSizing: "border-box", background: T.surfaceWarm }} />
            </label>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
              <label style={{ display: "block" }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>Datum</span>
                <input type="date" value={newEvent.date} onChange={e => setNewEvent(n => ({...n, date: e.target.value}))} style={{ width: "100%", marginTop: 6, padding: "11px 10px", border: `1.5px solid ${T.border}`, borderRadius: T.radiusSm, fontSize: 13, color: T.text, fontFamily: "inherit", outline: "none", boxSizing: "border-box", background: T.surfaceWarm }} />
              </label>
              <label style={{ display: "block" }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>Uhrzeit</span>
                <input type="time" value={newEvent.time} onChange={e => setNewEvent(n => ({...n, time: e.target.value}))} style={{ width: "100%", marginTop: 6, padding: "11px 10px", border: `1.5px solid ${T.border}`, borderRadius: T.radiusSm, fontSize: 13, color: T.text, fontFamily: "inherit", outline: "none", boxSizing: "border-box", background: T.surfaceWarm }} />
              </label>
            </div>

            <label style={{ display: "block", marginBottom: 14 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>Tier</span>
              <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                {pets.map(p => (
                  <button key={p.id} onClick={() => setNewEvent(n => ({...n, petId: p.id}))} style={{ flex: 1, padding: "10px", borderRadius: T.radiusSm, border: `2px solid ${newEvent.petId === p.id ? p.accent : T.border}`, background: newEvent.petId === p.id ? p.accent + "18" : T.surfaceWarm, cursor: "pointer", fontFamily: "inherit", fontWeight: 700, fontSize: 14, color: newEvent.petId === p.id ? p.accent : T.textMid }}>
                    {p.name}
                  </button>
                ))}
              </div>
            </label>

            <label style={{ display: "block", marginBottom: 20 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>Typ</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
                {["Tierarzt", "Impfung", "Medikament", "Pflege", "Sonstiges"].map(t => (
                  <button key={t} onClick={() => setNewEvent(n => ({...n, type: t}))} style={{ padding: "8px 14px", borderRadius: 20, border: `2px solid ${newEvent.type === t ? themeColor : T.border}`, background: newEvent.type === t ? themeColor : T.surfaceWarm, cursor: "pointer", fontFamily: "inherit", fontWeight: 600, fontSize: 13, color: newEvent.type === t ? "#fff" : T.textMid }}>
                    {t}
                  </button>
                ))}
              </div>
            </label>

            <label style={{ display: "block", marginBottom: 20 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: T.textMid }}>Erinnerung</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
                {[{ label: "Am Tag", days: 0 }, { label: "1 Tag vorher", days: 1 }, { label: "3 Tage vorher", days: 3 }, { label: "1 Woche vorher", days: 7 }].map(r => (
                  <button key={r.days} onClick={() => setNewEvent(n => ({...n, reminder: r.days}))} style={{ padding: "8px 14px", borderRadius: 20, border: `2px solid ${newEvent.reminder === r.days ? themeColor : T.border}`, background: newEvent.reminder === r.days ? themeColor : T.surfaceWarm, cursor: "pointer", fontFamily: "inherit", fontWeight: 600, fontSize: 13, color: newEvent.reminder === r.days ? "#fff" : T.textMid }}>
                    {r.label}
                  </button>
                ))}
              </div>
            </label>

            <button onClick={addEvent} style={{ ...btn(themeColor), width: "100%" }}>
              <Plus style={{ width: 15, height: 15 }} /> Termin speichern
            </button>
          </div>
        </div>
      )}

      {/* BOTTOM NAV */}
      <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 40, background: T.surface, borderTop: `1px solid ${T.border}`, paddingBottom: "env(safe-area-inset-bottom, 6px)", paddingTop: 7, paddingLeft: 10, paddingRight: 10 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", maxWidth: 520, margin: "0 auto", gap: 3 }}>
          {tabs.map(([id, label, Icon]) => {
            const active = tab === id || (tab === "profile" && id === "home");
            const isEm = id === "emergency";
            return (
              <button key={id} onClick={() => setTab(id)} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, padding: "9px 0", border: "none", cursor: "pointer", borderRadius: T.radiusSm, background: active?(isEm?"#F5E8E8":T.surfaceWarm):"transparent", fontFamily: "inherit" }}>
                <Icon style={{ width: 21, height: 21, color: active?(isEm?T.red:themeColor):T.textMuted }} />
                <span style={{ fontSize: 11, fontWeight: active?700:500, color: active?(isEm?T.red:themeColor):T.textMuted, letterSpacing: "-0.1px" }}>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </main>
  );
}

function NearbyDogCard({ dog, onBlock, onReport, onRequest, onSetStatus, reported, requestStatus }: { dog: NearbyDog; onBlock: ()=>void; onReport: ()=>void; onRequest: ()=>void; onSetStatus: (s: MeetRequestStatus)=>void; reported: boolean; requestStatus?: MeetRequestStatus }) {
  const cc = { "Sehr passend": ["#E6F2EE","#2F6B57","Sehr passend"], Neutral: ["#F7EEE2","#8A5020","Neutral"], "Besser Abstand halten": ["#F5E8E8","#8A3030","Abstand"] }[dog.compatibility];
  const card: React.CSSProperties = { border: `1.5px solid #E6DDD4`, borderRadius: "14px", overflow: "hidden", background: "#fff" };
  const btn2 = (bg: string, color="#fff"): React.CSSProperties => ({ display:"flex",alignItems:"center",justifyContent:"center",gap:6,background:bg,color,border:bg==="transparent"?"1.5px solid #E6DDD4":"none",borderRadius:"10px",padding:"11px 14px",fontSize:13,fontWeight:600,cursor:"pointer",flex:1,fontFamily:"inherit" });

  return (
    <div style={card}>
      <div style={{ height: 3, background: dog.accent }} />
      <div style={{ padding: 13 }}>
        <div style={{ display:"flex",alignItems:"flex-start",gap:11,marginBottom:11 }}>
          <div style={{ width:42,height:42,borderRadius:11,background:dog.accent+"22",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
            <Dog style={{ width:20,height:20,color:dog.accent }} />
          </div>
          <div style={{ flex:1,minWidth:0 }}>
            <div style={{ display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",marginBottom:2 }}>
              <span style={{ fontFamily:"'DM Serif Display',Georgia,serif",fontSize:17,fontWeight:400,color:"#1A1714" }}>{dog.name}</span>
              <span style={{ padding:"2px 8px",borderRadius:100,fontSize:11,fontWeight:700,background:cc[0],color:cc[1] }}>{cc[2]}</span>
            </div>
            <div style={{ fontSize:12,color:"#A39B92" }}>{dog.breed} · {dog.age}</div>
            <div style={{ fontSize:13,color:"#5C5549",marginTop:3 }}>{dog.character}</div>
          </div>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6,marginBottom:11 }}>
          {[{I:MapPin,l:"Entfernung",v:dog.distance},{I:Navigation,l:"Bereich",v:dog.area},{I:Timer,l:"Sichtbar",v:dog.visibility}].map(f=>(
            <div key={f.l} style={{ background:"#F9F6F2",borderRadius:"10px",padding:"8px 9px" }}>
              <f.I style={{ width:11,height:11,color:"#A39B92",marginBottom:3 }} />
              <div style={{ fontSize:10,color:"#A39B92",textTransform:"uppercase",letterSpacing:"0.06em",fontWeight:600 }}>{f.l}</div>
              <div style={{ fontSize:12,fontWeight:700,color:"#1A1714",marginTop:2 }}>{f.v}</div>
            </div>
          ))}
        </div>
        <div style={{ background:"#F9F6F2",borderRadius:"10px",padding:"11px",marginBottom:11 }}>
          <div style={{ fontSize:12,fontWeight:700,color:"#1A1714",marginBottom:3 }}>Warum dieser Hinweis?</div>
          <div style={{ fontSize:13,color:"#5C5549",lineHeight:1.5 }}>{dog.reason}</div>
          <div style={{ fontSize:13,fontWeight:600,color:dog.accent,marginTop:5 }}>{dog.walkStyle}</div>
        </div>
        {requestStatus ? (
          <div style={{ background:"#F9F6F2",borderRadius:"10px",padding:"11px",marginBottom:10 }}>
            <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:9 }}>
              <span style={{ fontSize:13,fontWeight:700 }}>Treff-Anfrage</span>
              <span style={{ padding:"2px 9px",borderRadius:100,fontSize:11,fontWeight:700,background:requestStatus==="angenommen"?"#E6F2EE":requestStatus==="abgelehnt"?"#F5E8E8":"#F7EEE2",color:requestStatus==="angenommen"?"#2F6B57":requestStatus==="abgelehnt"?"#8A3030":"#8A5020" }}>{requestStatus==="offen"?"Offen":requestStatus==="angenommen"?"Angenommen":"Abgelehnt"}</span>
            </div>
            {requestStatus==="offen"?(
              <div style={{ display:"flex",gap:8 }}>
                <button onClick={()=>onSetStatus("angenommen")} style={btn2("#5A8E7B")}>Annehmen</button>
                <button onClick={()=>onSetStatus("abgelehnt")} style={btn2("transparent","#B85C5C")}>Ablehnen</button>
              </div>
            ):(
              <button onClick={onRequest} style={btn2("transparent","#5C5549")}>Erneut anfragen</button>
            )}
          </div>
        ):(
          <button onClick={onRequest} style={{ ...btn2("#1E2D3D"),width:"100%",marginBottom:10 }}><Users style={{ width:15,height:15 }} />Treffen anfragen</button>
        )}
        <div style={{ display:"flex",gap:8 }}>
          <button onClick={onBlock} style={btn2("transparent","#5C5549")}><Ban style={{ width:13,height:13 }} />Blockieren</button>
          <button onClick={onReport} disabled={reported} style={{ ...btn2("transparent",reported?"#A39B92":"#B85C5C"),opacity:reported?0.6:1 }}><Flag style={{ width:13,height:13 }} />{reported?"Gemeldet":"Melden"}</button>
        </div>
      </div>
    </div>
  );
}

export default App;
