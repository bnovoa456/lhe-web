#!/usr/bin/env python3
"""Descarga fotos y HDRIs, organiza modelos 3D y genera manifest.json. Solo librería estándar."""
import json, os, shutil, struct, subprocess, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MEDIA, MODELS, RAW = ROOT / "public/demo-media", ROOT / "public/models", ROOT / "assets_raw"
UA = {"User-Agent": "lhe-assets-pipeline/1.0"}
PHOTOS = {
    "cafeteria": ["espresso", "latte art", "coffee beans", "coffee bar editorial"],
    "tech": ["minimalist smartphone", "studio lighting", "computer hardware"],
    "bodega": ["red wine bottle", "wine glass", "dark wood table"],
    "perfumeria": ["perfume bottle", "glass texture", "natural window light"],
}
HDRIS = ["studio_small_08", "brown_photostudio_02"]
MODEL_NAMES = ["coffe cup", "aiphone_15_pro_-_low_poly_smartphone",
               "red_wine_bottle__black__gold_label", "perfume_bottle"]
missing = []

def get(url, headers={}):
    with urllib.request.urlopen(urllib.request.Request(url, headers={**UA, **headers}), timeout=30) as r:
        return r.read()

def jpeg_size(data):
    i = 2
    while i + 9 < len(data):
        marker, length = data[i + 1], struct.unpack(">H", data[i + 2:i + 4])[0]
        if marker in (0xC0, 0xC1, 0xC2):
            h, w = struct.unpack(">HH", data[i + 5:i + 9])
            return w, h
        i += 2 + length
    return None, None

def search(query):
    q = urllib.parse.quote(query)
    if key := os.getenv("PEXELS_API_KEY"):
        p = json.loads(get(f"https://api.pexels.com/v1/search?query={q}&per_page=1&orientation=landscape",
                           {"Authorization": key}))["photos"][0]
        return p["src"]["large2x"], {"author": p["photographer"], "source": p["url"], "license": "Pexels License"}
    if key := os.getenv("UNSPLASH_ACCESS_KEY"):
        auth = {"Authorization": f"Client-ID {key}"}
        p = json.loads(get(f"https://api.unsplash.com/search/photos?query={q}&per_page=1&orientation=landscape", auth))["results"][0]
        get(p["links"]["download_location"], auth)  # aviso de descarga que exige Unsplash
        return p["urls"]["regular"], {"author": p["user"]["name"], "source": p["links"]["html"], "license": "Unsplash License"}
    raise RuntimeError("sin PEXELS_API_KEY ni UNSPLASH_ACCESS_KEY")

def rel(path):
    return path.relative_to(ROOT).as_posix()

def main():
    manifest = {"images": [], "hdris": [], "models": []}
    for folder in (MEDIA / "hdri", MODELS / "opt"):
        folder.mkdir(parents=True, exist_ok=True)
    for category, queries in PHOTOS.items():
        for query in queries:
            dest = MEDIA / f"{category}-{query.replace(' ', '-')}.jpg"
            try:
                url, credit = search(query)
                data = get(url)
                dest.write_bytes(data)
                w, h = jpeg_size(data)
                manifest["images"].append({"path": rel(dest), "category": category, "alt": query, "width": w, "height": h, **credit})
            except Exception as e:
                missing.append(f"Imagen {category} / {query}: {e}")
    for name in HDRIS:
        dest = MEDIA / "hdri" / f"{name}_1k.hdr"
        try:
            if not dest.exists():
                info = json.loads(get(f"https://api.polyhaven.com/files/{name}"))
                dest.write_bytes(get(info["hdri"]["1k"]["hdr"]["url"]))
            manifest["hdris"].append({"path": rel(dest), "width": 1024, "height": 512,
                                      "source": f"https://polyhaven.com/a/{name}", "license": "CC0"})
        except Exception as e:
            missing.append(f"HDRI {name}: {e}")
    tool = shutil.which("gltf-transform")
    for name in MODEL_NAMES:
        target = MODELS / f"{name.replace(' ', '_')}.glb"
        found = [p for p in RAW.rglob("*.glb") if p.stem == name or name in p.relative_to(RAW).parts[:-1]]
        if found:
            shutil.copy2(found[0], target)
        if not target.exists():
            missing.append(f"Modelo {target.name}: falta un .glb en assets_raw/ (nombre o carpeta '{name}')")
            continue
        # autor y licencia no se pueden deducir del archivo: completarlos a mano
        entry = {"path": rel(target), "bytes": target.stat().st_size, "author": "COMPLETAR", "license": "COMPLETAR"}
        if tool:
            opt = MODELS / "opt" / target.name
            try:
                subprocess.run([tool, "optimize", str(target), str(opt), "--compress", "draco"], check=True, capture_output=True)
                entry.update(optimized=rel(opt), optimizedBytes=opt.stat().st_size)
                entry["inspect"] = subprocess.run([tool, "inspect", str(target)], capture_output=True, text=True).stdout
            except Exception as e:
                missing.append(f"Optimización {target.name}: {e}")
        manifest["models"].append(entry)
    if not tool:
        missing.append("gltf-transform no está instalado: sin copias optimizadas ni conteo de triángulos")
    inspections = "".join(f"\n## {m['path']}\n\n{m.pop('inspect')}" for m in manifest["models"] if "inspect" in m)
    (MEDIA / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    counts = ", ".join(f"{len(v)} {k}" for k, v in manifest.items())
    report = f"# Reporte de assets\n\nObtenidos: {counts}\n\n## Faltantes\n\n" + "".join(f"- {m}\n" for m in missing) + inspections
    (ROOT / "assets_pipeline/report.md").write_text(report, encoding="utf-8")
    print(f"Obtenidos: {counts}. Faltantes o avisos: {len(missing)}. Ver assets_pipeline/report.md")

if __name__ == "__main__":
    main()
