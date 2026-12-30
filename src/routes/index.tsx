import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import p1 from "@/assets/p1.jpg";
import p2 from "@/assets/p2.jpg";
import p3 from "@/assets/p3.jpg";
import p4 from "@/assets/p4.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Enes Malik Arı — Photography" },
      { name: "description", content: "Landscape, street and travel photography by Enes Malik Arı." },
      { property: "og:title", content: "Enes Malik Arı — Photography" },
      { property: "og:description", content: "Landscape, street and travel photography by Enes Malik Arı." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const API = import.meta.env['VITE_API_URL'] ?? "http://localhost:8000";

type Photo = { src: string; title: string; cat: string; w?: number; h?: number };

const samples: Photo[] = [
  { src: p1, title: "Above the Mist", cat: "Landscape", w: 1536, h: 1024 },
  { src: p2, title: "Descent, Cihangir", cat: "Street", w: 1024, h: 1344 },
  { src: p3, title: "Morning Çay", cat: "Still Life", w: 1024, h: 1344 },
  { src: p4, title: "Bosphorus Hour", cat: "Travel", w: 1536, h: 1024 },
];

function Index() {
  const [open, setOpen] = useState<number | null>(null);
  const [uploaded, setUploaded] = useState<Photo[]>([]);
  const [status, setStatus] = useState("");

  const load = () =>
    fetch(`${API}/photos`)
      .then((r) => r.json())
      .then((items: { url: string; title: string; category: string }[]) =>
        setUploaded(items.map((i) => ({ src: API + i.url, title: i.title, cat: i.category }))),
      )
      .catch(() => setUploaded([]));
  useEffect(() => { load(); }, []);

  const onUpload = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("Uploading…");
    try {
      const r = await fetch(`${API}/photos`, { method: "POST", body: new FormData(form) });
      if (!r.ok) throw new Error((await r.json()).detail ?? "Upload failed");
      form.reset();
      setStatus("Uploaded ✓");
      load();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload failed — is the backend running?");
    }
  };

  const photos = [...uploaded, ...samples];
  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="flex items-center justify-between px-6 py-6 md:px-12">
        <span className="font-display text-xl tracking-wide">Enes Malik Arı</span>
        <nav className="flex gap-6 text-xs uppercase tracking-[0.25em] text-muted-foreground">
          <a href="#work" className="hover:text-primary">Work</a>
          <a href="#about" className="hover:text-primary">About</a>
          <a href="#contact" className="hover:text-primary">Contact</a>
        </nav>
      </header>

      <section className="relative mx-6 h-[78vh] overflow-hidden md:mx-12">
        <img src={p1} alt="Misty mountains at dawn" width={1536} height={1024} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/10 to-transparent" />
        <div className="absolute bottom-10 left-8 md:left-14">
          <p className="mb-3 text-xs uppercase tracking-[0.35em] text-primary">Photographer · Istanbul</p>
          <h1 className="font-display text-5xl leading-none md:text-8xl">Selected İş,<br /><em>sessiz ışık....</em></h1>
        </div>
      </section>

      <section id="work" className="px-6 py-24 md:px-12">
        <div className="mb-12 flex items-end justify-between border-b border-border pb-4">
          <h2 className="font-display text-4xl">Selected Work</h2>
          <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground">{photos.length} frames</span>
        </div>
        <form onSubmit={onUpload} className="mb-12 flex flex-wrap items-center gap-3 text-sm">
          <input name="file" type="file" accept="image/jpeg,image/png,image/webp" required className="text-muted-foreground" />
          <input name="title" placeholder="Title" className="border border-input bg-transparent px-3 py-2" />
          <input name="category" placeholder="Category" className="border border-input bg-transparent px-3 py-2" />
          <button type="submit" className="bg-primary px-5 py-2 text-xs uppercase tracking-[0.2em] text-primary-foreground hover:opacity-90">Upload</button>
          {status && <span className="text-muted-foreground">{status}</span>}
        </form>
        <div className="columns-1 gap-6 md:columns-2">
          {photos.map((p, i) => (
            <button key={p.src} onClick={() => setOpen(i)} className="group mb-6 block w-full break-inside-avoid text-left">
              <div className="overflow-hidden">
                <img src={p.src} alt={p.title} width={p.w} height={p.h} loading="lazy"
                  className="w-full transition-transform duration-700 group-hover:scale-105" />
              </div>
              <div className="mt-3 flex justify-between text-sm">
                <span className="font-display text-lg">{p.title}</span>
                <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{p.cat}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section id="about" className="grid gap-10 border-t border-border px-6 py-24 md:grid-cols-2 md:px-12">
        <h2 className="font-display text-4xl">About</h2>
        <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
          I'm Enes Malik Arı, a photographer chasing the in-between moments — fog lifting off ridgelines,
          shadows crossing old streets, the last ferry before dusk. Available for editorial, travel and commissioned work.
        </p>
      </section>

      <footer id="contact" className="border-t border-border px-6 py-24 text-center md:px-12">
        <p className="mb-4 text-xs uppercase tracking-[0.35em] text-muted-foreground">Let's work together</p>
        <a href="mailto:hello@enesmalikari.com" className="font-display text-4xl text-primary hover:underline md:text-6xl">
          hello@enesmalikari.com
        </a>
        <p className="mt-16 text-xs text-muted-foreground">© {new Date().getFullYear()} Enes Malik Arı</p>
      </footer>

      {open !== null && (
        <div onClick={() => setOpen(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 p-6">
          <img src={photos[open]?.src} alt={photos[open]?.title} className="max-h-full max-w-full object-contain" />
        </div>
      )}
    </main>
  );
}
