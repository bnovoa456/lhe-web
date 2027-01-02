import { lazy, Suspense, useEffect } from "react";
import DemoCatalog from "../components/catalog/DemoCatalog.jsx";
import { useReducedMotion } from "../hooks/useReducedMotion.js";

const baseUrl = import.meta.env.BASE_URL;

const demos = {
  cafe: lazy(() => import("../demos/coffee/CoffeeDemo.jsx")),
  tecnologia: lazy(() => import("../demos/technology/TechnologyDemo.jsx")),
  bodega: lazy(() => import("../demos/winery/WineryDemo.jsx")),
  perfumeria: lazy(() => import("../demos/perfume/PerfumeDemo.jsx")),
};

export default function DemoSuite() {
  const reducedMotion = useReducedMotion();
  const slug = window.location.pathname.split("/").filter(Boolean).at(-1);
  const ActiveDemo = demos[slug] || null;

  useEffect(() => {
    document.body.classList.add("lhe-demo-open");
    return () => document.body.classList.remove("lhe-demo-open");
  }, []);

  return (
    <main className="lhe-suite" data-reduced-motion={reducedMotion}>
      <header className="lhe-suite__header">
        <a className="lhe-suite__brand" href={baseUrl} aria-label="Yoko inicio">Yoko<span>®</span></a>
        <span className="lhe-suite__eyebrow">EXPERIENCIAS DIGITALES / YOKO</span>
      </header>
      {ActiveDemo ? (
        <Suspense fallback={<div className="lhe-demo-loading">Cargando experiencia…</div>}>
          <ActiveDemo onBack={() => { window.location.href = `${baseUrl}demos/experiencias/`; }} />
        </Suspense>
      ) : (
        <DemoCatalog />
      )}
    </main>
  );
}
