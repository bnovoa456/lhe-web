export default {
  id: "winery", brand: "ALTURA", category: "SIGNATURE WINERY",
  hero: "Una historia marcada por el tiempo.",
  subhead: "De la tierra a la botella, cada detalle cuenta el origen.",
  model: { kind: "winery", url: `${import.meta.env.BASE_URL}public/models/red_wine_bottle__black__gold_label.glb`, targetSize: 2.6, accent: "#a53b3d" },
  coin: { label: "ALTURA", color: "#c6a15b" },
  sections: [
    { kicker: "TERRITORIO", title: "El carácter de un lugar.", copy: "El paisaje, la altura y el clima definen el carácter de cada cosecha.", align: "left" },
    { kicker: "OFICIO", title: "El tiempo también transforma.", copy: "La elaboración se presenta con cuidado, conocimiento y atención al detalle.", align: "right" },
    { kicker: "VARIEDAD", title: "Capas que cuentan su origen.", copy: "Aroma y estructura se describen como parte de una tradición vitivinícola mendocina.", align: "left" },
    { kicker: "LA BOTELLA", title: "Una expresión de su origen.", copy: "El envase reúne territorio, oficio e identidad en un objeto singular.", align: "right" }
  ],
  outro: "El paisaje también deja su firma.", cta: "CONOCÉ EL TERRITORIO ALTURA"
};
