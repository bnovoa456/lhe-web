import { useState } from "react";
import DemoCard from "./DemoCard.jsx";
import DemoPreview from "./DemoPreview.jsx";

const baseUrl = import.meta.env.BASE_URL;
const items = [
  { id: "coffee", href: `${baseUrl}demos/experiencias/cafe/`, number: "01", category: "CAFÉ DE ESPECIALIDAD", title: "El origen, en cada taza.", name: "AUREA / Café de autor", description: "Del origen a la extracción: un ritual contado en capas.", image: "coffee" },
  { id: "technology", href: `${baseUrl}demos/experiencias/tecnologia/`, number: "02", category: "TECNOLOGÍA", title: "Diseñado para avanzar.", name: "NEXUS / Hardware", description: "Ingeniería, precisión y tecnología en movimiento.", image: "technology" },
  { id: "winery", href: `${baseUrl}demos/experiencias/bodega/`, number: "03", category: "BODEGA · MENDOZA", title: "Una historia hecha con tiempo.", name: "ALTURA / Bodega de autor", description: "Territorio, oficio y elaboración presentados como una pieza editorial. Experiencia informativa para mayores de 18 años.", image: "winery" },
  { id: "perfume", href: `${baseUrl}demos/experiencias/perfumeria/`, number: "04", category: "PERFUMERÍA", title: "Lo invisible toma forma.", name: "ESSENZA / Atelier", description: "Una identidad sensorial que se revela al recorrerla.", image: "perfume" }
];

export default function DemoCatalog() {
  const [preview, setPreview] = useState(null);
  return (
    <section className="lhe-catalog">
      <div className="lhe-catalog__intro">
        <p className="lhe-kicker">YOKO / PORTFOLIO INTERACTIVO</p>
        <h1>Diseño en movimiento.<br /><i>Ideas con intención.</i></h1>
        <p className="lhe-catalog__lead">Cuatro conceptos donde diseño, tecnología y movimiento cuentan una historia.</p>
      </div>
      <div className="lhe-catalog__grid">
        {items.map((item) => <DemoCard key={item.id} item={item} onPreview={() => setPreview(item)} />)}
      </div>
      {preview && <DemoPreview item={preview} onClose={() => setPreview(null)} onOpen={() => { window.location.href = preview.href; }} />}
    </section>
  );
}
