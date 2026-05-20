import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Camera, Plus, Trash2, Image, ArrowLeft } from "lucide-react";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { Link } from "wouter";

export default function PhotoAlbum() {
  const { isAuthenticated } = useAuth();
  const [selectedPetId, setSelectedPetId] = useState<string>("");
  const [addOpen, setAddOpen] = useState(false);

  const petsQuery = trpc.pets.list.useQuery(undefined, { enabled: isAuthenticated });
  const photosQuery = trpc.petPhotos.listByPet.useQuery(
    { petId: Number(selectedPetId) },
    { enabled: isAuthenticated && !!selectedPetId }
  );
  const utils = trpc.useUtils();

  const uploadPhoto = trpc.petPhotos.upload.useMutation({
    onSuccess: () => {
      utils.petPhotos.listByPet.invalidate({ petId: Number(selectedPetId) });
      setAddOpen(false);
      toast.success("Foto hochgeladen!");
    },
    onError: () => toast.error("Fehler beim Hochladen"),
  });

  const deletePhoto = trpc.petPhotos.delete.useMutation({
    onSuccess: () => {
      utils.petPhotos.listByPet.invalidate({ petId: Number(selectedPetId) });
      toast.success("Foto gelöscht");
    },
  });

  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);

  if (!isAuthenticated) {
    return (
      <div className="container py-12 text-center">
        <Image className="w-16 h-16 mx-auto text-primary/40 mb-4" />
        <h1 className="font-serif text-3xl text-primary mb-2">Fotoalbum</h1>
        <p className="text-muted-foreground">Bitte melde dich an, um das Fotoalbum zu nutzen.</p>
      </div>
    );
  }

  return (
    <div className="container py-8 max-w-5xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div>
          <h1 className="font-serif text-3xl text-primary">Fotoalbum</h1>
          <p className="text-sm text-muted-foreground">Erinnerungen an deine Lieblinge festhalten</p>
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

        {selectedPetId && (
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground"><Plus className="w-4 h-4 mr-1" /> Foto hinzufügen</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="font-serif">Neues Foto hochladen</DialogTitle>
              </DialogHeader>
              <UploadPhotoForm
                petId={Number(selectedPetId)}
                onSubmit={(data) => uploadPhoto.mutate(data)}
                isLoading={uploadPhoto.isPending}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {!selectedPetId && (
        <div className="text-center py-16">
          <Camera className="w-16 h-16 mx-auto text-primary/30 mb-4" />
          <p className="text-muted-foreground">Wähle ein Tier aus, um dessen Fotoalbum zu sehen.</p>
        </div>
      )}

      {selectedPetId && photosQuery.data && photosQuery.data.length === 0 && (
        <div className="text-center py-16">
          <Image className="w-16 h-16 mx-auto text-primary/30 mb-4" />
          <p className="text-muted-foreground">Noch keine Fotos vorhanden. Lade das erste Foto hoch!</p>
        </div>
      )}

      {photosQuery.data && photosQuery.data.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {photosQuery.data.map((photo: any) => (
            <Card key={photo.id} className="overflow-hidden group relative cursor-pointer" onClick={() => setLightboxPhoto(photo.photoUrl)}>
              <CardContent className="p-0">
                <img src={photo.photoUrl} alt={photo.caption || "Foto"} className="w-full h-48 object-cover" />
                <div className="p-2">
                  {photo.caption && <p className="text-xs text-foreground truncate">{photo.caption}</p>}
                  {photo.photoDate && <p className="text-xs text-muted-foreground">{new Date(photo.photoDate).toLocaleDateString("de-DE")}</p>}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-white/80 hover:bg-red-50"
                  onClick={(e) => { e.stopPropagation(); deletePhoto.mutate({ id: photo.id }); }}
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightboxPhoto && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setLightboxPhoto(null)}>
          <img src={lightboxPhoto} alt="Vollbild" className="max-w-full max-h-full object-contain rounded-lg" />
        </div>
      )}
    </div>
  );
}

function UploadPhotoForm({ petId, onSubmit, isLoading }: {
  petId: number;
  onSubmit: (data: { petId: number; photoBase64: string; mimeType: string; caption?: string; photoDate?: string }) => void;
  isLoading: boolean;
}) {
  const [caption, setCaption] = useState("");
  const [photoDate, setPhotoDate] = useState(new Date().toISOString().split("T")[0]);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileData, setFileData] = useState<{ base64: string; mimeType: string } | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Datei zu groß (max. 5 MB)");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setPreview(result);
      const base64 = result.split(",")[1];
      setFileData({ base64, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      if (!fileData) { toast.error("Bitte wähle ein Foto aus"); return; }
      onSubmit({ petId, photoBase64: fileData.base64, mimeType: fileData.mimeType, caption: caption || undefined, photoDate: photoDate || undefined });
    }} className="space-y-4">
      <div>
        <Label>Foto *</Label>
        <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="block w-full text-sm mt-1" />
        {preview && <img src={preview} alt="Vorschau" className="mt-2 w-full h-40 object-cover rounded-md" />}
      </div>
      <div><Label>Beschreibung</Label><Input value={caption} onChange={e => setCaption(e.target.value)} placeholder="z.B. Erster Spaziergang im Park" /></div>
      <div><Label>Datum</Label><Input type="date" value={photoDate} onChange={e => setPhotoDate(e.target.value)} /></div>
      <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={isLoading || !fileData}>
        {isLoading ? "Wird hochgeladen..." : "Foto speichern"}
      </Button>
    </form>
  );
}
