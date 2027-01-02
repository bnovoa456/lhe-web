export default {
  id: "coffee", brand: "AUREA", category: "SPECIALTY COFFEE",
  hero: "Cada taza tiene un origen.",
  subhead: "Un recorrido cuidado, desde la cosecha hasta la taza.",
  model: { kind: "coffee", url: `${import.meta.env.BASE_URL}public/models/coffecup.glb`, targetSize: 2.25, accent: "#c77b42" },
  coin: { label: "AUREA", color: "#bd8b52" },
  sections: [
    { kicker: "ORIGEN", title: "Todo empieza en la tierra.", copy: "Cada región aporta un carácter propio. La historia empieza mucho antes de la taza.", align: "left" },
    { kicker: "TUESTE", title: "Tiempo, temperatura, precisión.", copy: "El tueste revela estructura, aroma y profundidad. Cada variable tiene intención.", align: "right" },
    { kicker: "EXTRACCIÓN", title: "Balance en cada detalle.", copy: "Molienda, presión y temperatura convergen en una extracción precisa.", align: "left" },
    { kicker: "LA TAZA", title: "Un momento para bajar el ritmo.", copy: "Una taza transforma un hábito cotidiano en un pequeño ritual.", align: "right" }
  ],
  outro: "Una taza, una historia.", cta: "CONOCÉ EL RITUAL AUREA"
};
