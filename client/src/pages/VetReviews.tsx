import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, Plus, Trash2, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "wouter";

export default function VetReviews() {
  const { isAuthenticated } = useAuth();
  const [selectedVetId, setSelectedVetId] = useState<string>("");
  const [addOpen, setAddOpen] = useState(false);

  const vetsQuery = trpc.vets.list.useQuery(undefined, { enabled: isAuthenticated });
  const reviewsQuery = trpc.vetReviews.listByVet.useQuery(
    { vetId: Number(selectedVetId) },
    { enabled: isAuthenticated && !!selectedVetId }
  );
  const utils = trpc.useUtils();

  const createReview = trpc.vetReviews.create.useMutation({
    onSuccess: () => {
      utils.vetReviews.listByVet.invalidate({ vetId: Number(selectedVetId) });
      setAddOpen(false);
      toast.success("Bewertung gespeichert!");
    },
    onError: () => toast.error("Fehler beim Speichern"),
  });

  const deleteReview = trpc.vetReviews.delete.useMutation({
    onSuccess: () => {
      utils.vetReviews.listByVet.invalidate({ vetId: Number(selectedVetId) });
      toast.success("Bewertung gelöscht");
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="container py-12 text-center">
        <Star className="w-16 h-16 mx-auto text-primary/40 mb-4" />
        <h1 className="font-serif text-3xl text-primary mb-2">Tierarzt-Bewertungen</h1>
        <p className="text-muted-foreground">Bitte melde dich an.</p>
      </div>
    );
  }

  return (
    <div className="container py-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div>
          <h1 className="font-serif text-3xl text-primary">Tierarzt-Bewertungen</h1>
          <p className="text-sm text-muted-foreground">Erfahrungen mit deinen Tierärzten festhalten</p>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <Select value={selectedVetId} onValueChange={setSelectedVetId}>
          <SelectTrigger className="w-[250px]">
            <SelectValue placeholder="Tierarzt auswählen" />
          </SelectTrigger>
          <SelectContent>
            {vetsQuery.data?.map((vet: any) => (
              <SelectItem key={vet.id} value={String(vet.id)}>{vet.name} {vet.clinic ? `(${vet.clinic})` : ""}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedVetId && (
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground"><Plus className="w-4 h-4 mr-1" /> Bewertung</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="font-serif">Tierarzt bewerten</DialogTitle>
              </DialogHeader>
              <ReviewForm
                vetId={Number(selectedVetId)}
                onSubmit={(data) => createReview.mutate(data)}
                isLoading={createReview.isPending}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {!selectedVetId && (
        <div className="text-center py-16">
          <Star className="w-16 h-16 mx-auto text-primary/30 mb-4" />
          <p className="text-muted-foreground">Wähle einen Tierarzt aus, um Bewertungen zu sehen oder zu schreiben.</p>
        </div>
      )}

      {selectedVetId && reviewsQuery.data && reviewsQuery.data.length === 0 && (
        <div className="text-center py-16">
          <p className="text-muted-foreground">Noch keine Bewertungen. Teile deine Erfahrung!</p>
        </div>
      )}

      {reviewsQuery.data && reviewsQuery.data.length > 0 && (
        <div className="space-y-3">
          {reviewsQuery.data.map((review: any) => (
            <Card key={review.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-1 mb-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className={`w-4 h-4 ${star <= review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-200"}`} />
                      ))}
                      {review.visitDate && <span className="text-xs text-muted-foreground ml-2">{new Date(review.visitDate).toLocaleDateString("de-DE")}</span>}
                    </div>
                    {review.title && <p className="font-medium text-sm">{review.title}</p>}
                    {review.content && <p className="text-sm text-muted-foreground mt-1">{review.content}</p>}
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => deleteReview.mutate({ id: review.id })}>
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

function ReviewForm({ vetId, onSubmit, isLoading }: {
  vetId: number;
  onSubmit: (data: any) => void;
  isLoading: boolean;
}) {
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [visitDate, setVisitDate] = useState(new Date().toISOString().split("T")[0]);

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      onSubmit({ vetId, rating, title: title || undefined, content: content || undefined, visitDate: visitDate || undefined });
    }} className="space-y-4">
      <div>
        <Label>Bewertung *</Label>
        <div className="flex items-center gap-1 mt-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button key={star} type="button" onClick={() => setRating(star)} className="p-0.5">
              <Star className={`w-6 h-6 ${star <= rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`} />
            </button>
          ))}
        </div>
      </div>
      <div><Label>Titel</Label><Input value={title} onChange={e => setTitle(e.target.value)} placeholder="z.B. Sehr kompetent und freundlich" /></div>
      <div><Label>Erfahrungsbericht</Label><Textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Wie war dein Besuch?" /></div>
      <div><Label>Besuchsdatum</Label><Input type="date" value={visitDate} onChange={e => setVisitDate(e.target.value)} /></div>
      <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={isLoading}>
        {isLoading ? "Wird gespeichert..." : "Bewertung speichern"}
      </Button>
    </form>
  );
}
