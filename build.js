// Voegt alle albums uit data/albums/*.json samen tot data/albums.json.
// Cloudflare Pages voert dit uit bij elke wijziging (buildcommando: node build.js).
const fs = require("fs");
const path = require("path");

const dir = path.join(__dirname, "data", "albums");
const jaarSleutel = j => { const n = parseInt(String(j).replace(/\D/g, ""), 10); return /</.test(String(j)) ? n - 0.5 : (n || 9999); };

const albums = fs.readdirSync(dir)
  .filter(f => f.endsWith(".json"))
  .map(f => {
    try { return JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); }
    catch (e) { console.warn("Overgeslagen (fout in bestand):", f, e.message); return null; }
  })
  .filter(a => a && a.titel)
  .map(a => ({ ...a, fotos: (a.fotos || []).filter(p => p && p.foto) }))
  .sort((a, b) => jaarSleutel(a.jaar) - jaarSleutel(b.jaar)
               || (a.volgorde ?? 999999) - (b.volgorde ?? 999999)
               || String(a.titel).localeCompare(String(b.titel), "nl"));

fs.writeFileSync(path.join(__dirname, "data", "albums.json"), JSON.stringify(albums, null, 2));
console.log(`${albums.length} albums samengevoegd in data/albums.json`);
