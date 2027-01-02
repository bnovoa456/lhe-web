export default {
  id: "perfume", brand: "ESSENZA", category: "ARTISAN PERFUMERY",
  hero: "Lo invisible toma forma.",
  subhead: "Una composición sensorial que aparece capa por capa.",
  model: { kind: "perfume", url: `${import.meta.env.BASE_URL}public/models/perfume_bottle.glb`, targetSize: 2.5, accent: "#d0a65d" },
  coin: { label: "ESSENZA", color: "#c5a66b" },
  sections: [
    { kicker: "NOTAS DE SALIDA", title: "La primera impresión.", copy: "Notas luminosas que abren la composición y marcan su primera impresión.", align: "left" },
    { kicker: "CORAZÓN", title: "El carácter se revela.", copy: "El corazón reúne la identidad central de la fragancia.", align: "right" },
    { kicker: "FONDO", title: "Una firma que permanece.", copy: "Notas profundas que construyen el recuerdo.", align: "left" },
    { kicker: "OFICIO", title: "Cada nota tiene un lugar.", copy: "Cada elemento forma parte de una composición equilibrada.", align: "right" }
  ],
  outro: "Una presencia que permanece.", cta: "DESCUBRÍ ESSENZA"
};
