import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getLoginUrl } from "@/const";
import { Bot, Send, AlertTriangle, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { Streamdown } from "streamdown";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function AiAssistant() {
  const { isAuthenticated } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [selectedPetId, setSelectedPetId] = useState<string>("");

  const petsQuery = trpc.pets.list.useQuery(undefined, { enabled: isAuthenticated });
  const pets = petsQuery.data || [];

  const askHealth = trpc.ai.askHealth.useMutation({
    onSuccess: (data) => {
      setMessages(prev => [...prev, { role: "assistant", content: data.answer }]);
    },
    onError: () => {
      setMessages(prev => [...prev, { role: "assistant", content: "Entschuldigung, es gab einen Fehler. Bitte versuche es erneut." }]);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const question = input.trim();
    setMessages(prev => [...prev, { role: "user", content: question }]);
    setInput("");

    // Build pet context if a pet is selected
    let petContext: string | undefined;
    if (selectedPetId) {
      const pet = pets.find(p => p.id === Number(selectedPetId));
      if (pet) {
        petContext = `Tierart: ${pet.species}, Name: ${pet.name}${pet.breed ? `, Rasse: ${pet.breed}` : ""}${pet.dateOfBirth ? `, Geburtsdatum: ${pet.dateOfBirth}` : ""}${pet.gender && pet.gender !== "unknown" ? `, Geschlecht: ${pet.gender === "male" ? "männlich" : "weiblich"}` : ""}`;
      }
    }

    askHealth.mutate({ question, petContext });
  };

  if (!isAuthenticated) {
    return (
      <div className="container py-20 text-center">
        <Bot className="w-16 h-16 text-primary/40 mx-auto mb-6" />
        <h2 className="text-2xl font-serif font-semibold mb-4">KI-Gesundheitsassistent</h2>
        <p className="text-muted-foreground mb-6">Melde dich an, um den KI-Assistenten zu nutzen.</p>
        <Button onClick={() => { window.location.href = getLoginUrl(); }} className="bg-primary text-primary-foreground">
          Jetzt anmelden
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-8 md:py-12 max-w-3xl">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <Bot className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-serif font-semibold">KI-Gesundheitsassistent</h1>
        <p className="text-muted-foreground mt-2">
          Stelle Fragen zu Symptomen, Ernährung, Pflege oder Notfällen
        </p>
      </div>

      {/* Disclaimer */}
      <Card className="mb-6 border-amber-200/50 bg-amber-50/30">
        <CardContent className="p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">
            Der KI-Assistent ersetzt keinen Tierarzt. Bei ernsten Symptomen oder Notfällen suche bitte sofort einen Tierarzt auf.
          </p>
        </CardContent>
      </Card>

      {/* Pet Selector */}
      {pets.length > 0 && (
        <div className="mb-6">
          <Select value={selectedPetId} onValueChange={setSelectedPetId}>
            <SelectTrigger className="w-full sm:w-64">
              <SelectValue placeholder="Haustier auswählen (optional)" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Kein bestimmtes Tier</SelectItem>
              {pets.map(pet => (
                <SelectItem key={pet.id} value={String(pet.id)}>
                  {pet.name} ({pet.species})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Chat Messages */}
      <div className="space-y-4 mb-6 min-h-[200px]">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <Sparkles className="w-8 h-8 text-primary/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              Stelle eine Frage, z.B. &quot;Mein Hund frisst Gras – ist das normal?&quot;
            </p>
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {[
                "Symptome einer Vergiftung beim Hund",
                "Wie oft sollte ich meine Katze impfen?",
                "Mein Pferd hustet – was kann das sein?",
              ].map(suggestion => (
                <button
                  key={suggestion}
                  onClick={() => setInput(suggestion)}
                  className="text-xs px-3 py-1.5 rounded-full bg-primary/5 text-primary hover:bg-primary/10 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground rounded-br-md"
                  : "bg-muted/50 text-foreground rounded-bl-md"
              }`}
            >
              {msg.role === "assistant" ? (
                <div className="text-sm prose prose-sm max-w-none">
                  <Streamdown>{msg.content}</Streamdown>
                </div>
              ) : (
                <p className="text-sm">{msg.content}</p>
              )}
            </div>
          </div>
        ))}

        {askHealth.isPending && (
          <div className="flex justify-start">
            <div className="bg-muted/50 rounded-2xl rounded-bl-md px-4 py-3">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="sticky bottom-4">
        <div className="flex gap-2 bg-card border border-border/50 rounded-xl p-2 shadow-sm">
          <Textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Stelle eine Frage zu deinem Haustier..."
            rows={1}
            className="border-0 focus-visible:ring-0 resize-none min-h-[40px] max-h-[120px]"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          <Button
            type="submit"
            size="sm"
            className="bg-primary text-primary-foreground self-end"
            disabled={!input.trim() || askHealth.isPending}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
