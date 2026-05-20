import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExternalLink, ShoppingBag, Dog, Cat, Rabbit, Bird } from "lucide-react";

const petCategories = [
  { id: "hunde", label: "Hunde", icon: Dog },
  { id: "katzen", label: "Katzen", icon: Cat },
  { id: "pferde", label: "Pferde", icon: Dog },
  { id: "kleintiere", label: "Kleintiere", icon: Rabbit },
  { id: "voegel", label: "Vögel", icon: Bird },
  { id: "reptilien", label: "Reptilien", icon: Bird },
];

const shopLinks: Record<string, { name: string; url: string; description: string }[]> = {
  futter: [
    { name: "Fressnapf", url: "https://www.fressnapf.de", description: "Deutschlands größter Fachhändler für Tierbedarf" },
    { name: "Zooplus", url: "https://www.zooplus.de", description: "Online-Shop mit großer Auswahl und günstigen Preisen" },
    { name: "Zooroyal", url: "https://www.zooroyal.de", description: "Qualitätsfutter und Snacks für alle Tierarten" },
    { name: "Futterhaus", url: "https://www.futterhaus.de", description: "Fachmarkt für Tiernahrung und Zubehör" },
  ],
  spielzeug: [
    { name: "Fressnapf", url: "https://www.fressnapf.de/c/spielzeug/", description: "Spielzeug für Hunde, Katzen und Kleintiere" },
    { name: "Zooplus", url: "https://www.zooplus.de/shop/hunde/hundespielzeug", description: "Interaktives Spielzeug und Kauspielzeug" },
    { name: "Amazon Haustier", url: "https://www.amazon.de/Haustier/b?node=340852031", description: "Riesige Auswahl an Tierspielzeug" },
  ],
  pflege: [
    { name: "Fressnapf Pflege", url: "https://www.fressnapf.de/c/pflege-hygiene/", description: "Bürsten, Shampoos und Pflegeprodukte" },
    { name: "Zooplus Pflege", url: "https://www.zooplus.de/shop/hunde/hundepflege", description: "Fellpflege, Krallenpflege und mehr" },
    { name: "Tiierisch.de", url: "https://www.tiierisch.de", description: "Spezialist für Tierpflege und Hygiene" },
  ],
  zubehoer: [
    { name: "Fressnapf", url: "https://www.fressnapf.de", description: "Leinen, Halsbänder, Transportboxen und mehr" },
    { name: "Zooplus", url: "https://www.zooplus.de/shop/hunde/hundezubehoer", description: "Zubehör für den Alltag mit deinem Tier" },
    { name: "Schecker", url: "https://www.schecker.de", description: "Hundezubehör-Spezialist seit 1975" },
    { name: "Krämer Pferdesport", url: "https://www.kraemer.de", description: "Alles für Pferd und Reiter" },
  ],
  gesundheit: [
    { name: "Medpets", url: "https://www.medpets.de", description: "Online-Tierapotheke mit Tierarzneimitteln" },
    { name: "Shop-Apotheke Tier", url: "https://www.shop-apotheke.com/tiergesundheit/", description: "Nahrungsergänzung und Gesundheitsprodukte" },
    { name: "Vetena", url: "https://www.vetena.de", description: "Tiermedizinische Produkte und Ergänzungsfutter" },
  ],
};

const subCategories = [
  { id: "futter", label: "Futter & Snacks", emoji: "🍖" },
  { id: "spielzeug", label: "Spielzeug", emoji: "🎾" },
  { id: "pflege", label: "Pflege & Hygiene", emoji: "✨" },
  { id: "zubehoer", label: "Zubehör", emoji: "🦮" },
  { id: "gesundheit", label: "Gesundheit", emoji: "💊" },
];

export default function Shop() {
  return (
    <div className="container py-8 md:py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-semibold flex items-center gap-3">
          <ShoppingBag className="w-8 h-8 text-primary/70" />
          Haustierbedarf
        </h1>
        <p className="text-muted-foreground mt-1">
          Empfohlene Shops für Futter, Spielzeug, Pflege und mehr
        </p>
      </div>

      {/* Pet Type Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {petCategories.map(cat => (
          <Card key={cat.id} className="border-border/50 hover:border-primary/30 transition-colors cursor-default">
            <CardContent className="p-4 text-center">
              <cat.icon className="w-8 h-8 mx-auto text-primary/60 mb-2" />
              <p className="text-sm font-medium">{cat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Shop Categories */}
      <Tabs defaultValue="futter" className="space-y-6">
        <TabsList className="bg-muted/50 flex-wrap h-auto gap-1 p-1">
          {subCategories.map(sub => (
            <TabsTrigger key={sub.id} value={sub.id} className="gap-1.5 text-xs sm:text-sm">
              <span>{sub.emoji}</span> {sub.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {subCategories.map(sub => (
          <TabsContent key={sub.id} value={sub.id}>
            <div className="grid gap-3 md:grid-cols-2">
              {shopLinks[sub.id]?.map(shop => (
                <a
                  key={shop.name}
                  href={shop.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Card className="border-border/50 hover:border-primary/40 hover:shadow-sm transition-all h-full">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-sm flex items-center gap-2">
                            {shop.name}
                            <ExternalLink className="w-3 h-3 text-muted-foreground" />
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">{shop.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </a>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Tip Section */}
      <Card className="mt-8 border-primary/20 bg-primary/5">
        <CardContent className="p-5">
          <h3 className="font-serif font-medium mb-2">Tipp: Preise vergleichen lohnt sich!</h3>
          <p className="text-sm text-muted-foreground">
            Die Preise für Tierfutter und Zubehör können je nach Shop stark variieren. 
            Vergleiche Angebote und achte auf Mengenrabatte bei regelmäßigen Bestellungen. 
            Viele Shops bieten auch Abo-Modelle mit Rabatten für wiederkehrende Lieferungen an.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
