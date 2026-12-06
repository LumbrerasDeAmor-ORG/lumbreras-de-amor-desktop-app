// Configuración visual (JSON), presets y compilador cliente para el Diseñador de Plantillas de Diplomas.
// Mantiene paridad exacta con packages/database/src/diplomaConfig.ts para vista previa instantánea en el navegador.

export type EstiloMarco = "doble" | "simple" | "punteado" | "esquinas" | "ninguno";
export type AlineacionTexto = "center" | "left" | "right";

export interface PlantillaDiplomaConfig {
  version: 1;
  margenExteriorMm: number;
  margenInteriorMm: number;
  alineacion: AlineacionTexto;
  fondoColor: string;
  fondoDegradado: boolean;
  fondoColorSecundario: string;
  fondoImagen: string;
  fondoImagenOpacidad: number;
  marcoEstilo: EstiloMarco;
  marcoGrosorMm: number;
  colorPrimario: string;
  colorSecundario: string;
  fuenteTitulo: string;
  fuenteCuerpo: string;
  tamanoTituloMm: number;
  tamanoNombreMm: number;
  tamanoCuerpoMm: number;
  colorTexto: string;
  marcaAguaActiva: boolean;
  marcaAguaTexto: string;
  marcaAguaColor: string;
  marcaAguaOpacidad: number;
  marcaAguaTamanoMm: number;
  marcaAguaRotacion: number;
  mostrarEmblema: boolean;
  mostrarCodigo: boolean;
  encabezado: string;
  tituloPrincipal: string;
  textoIntroduccion: string;
  textoPie: string;
  firma1Nombre: string;
  firma1Cargo: string;
  firma2Nombre: string;
  firma2Cargo: string;
}

export const FUENTES_DISPONIBLES = [
  { id: 'Georgia, "Times New Roman", serif', label: "Clásica Serif (Georgia)" },
  { id: '"Palatino Linotype", "Book Antiqua", Palatino, serif', label: "Editorial Elegante (Palatino)" },
  { id: '"Inter Variable", "Helvetica Neue", Arial, sans-serif', label: "Moderna Sans (Inter)" },
  { id: '"Saira Variable", "Trebuchet MS", sans-serif', label: "Institucional Display (Saira)" },
  { id: '"Trebuchet MS", "Segoe UI", sans-serif', label: "Limpia Humanista (Trebuchet)" },
  { id: '"Courier New", Courier, monospace', label: "Máquina de escribir (Courier)" },
] as const;

export const CONFIG_PLANTILLA_PREDETERMINADA: PlantillaDiplomaConfig = {
  version: 1,
  margenExteriorMm: 8,
  margenInteriorMm: 18,
  alineacion: "center",
  fondoColor: "#fffdf9",
  fondoDegradado: false,
  fondoColorSecundario: "#f8f2fb",
  fondoImagen: "",
  fondoImagenOpacidad: 0.18,
  marcoEstilo: "doble",
  marcoGrosorMm: 2.2,
  colorPrimario: "#4c1763",
  colorSecundario: "#71b8b1",
  fuenteTitulo: 'Georgia, "Times New Roman", serif',
  fuenteCuerpo: '"Inter Variable", "Helvetica Neue", Arial, sans-serif',
  tamanoTituloMm: 15,
  tamanoNombreMm: 13,
  tamanoCuerpoMm: 4.6,
  colorTexto: "#1e0a2b",
  marcaAguaActiva: false,
  marcaAguaTexto: "LUMBRERAS DE AMOR",
  marcaAguaColor: "#4c1763",
  marcaAguaOpacidad: 0.06,
  marcaAguaTamanoMm: 26,
  marcaAguaRotacion: -25,
  mostrarEmblema: true,
  mostrarCodigo: true,
  encabezado: "{{organizacion}}",
  tituloPrincipal: "Diploma",
  textoIntroduccion: "se otorga con gratitud a",
  textoPie: "Entregado el {{fecha_entrega}}",
  firma1Nombre: "",
  firma1Cargo: "",
  firma2Nombre: "",
  firma2Cargo: "",
};

export const PRESETS_PLANTILLA: Array<{ id: string; nombre: string; config: Partial<PlantillaDiplomaConfig> }> = [
  {
    id: "institucional",
    nombre: "Institucional ONG",
    config: { ...CONFIG_PLANTILLA_PREDETERMINADA },
  },
  {
    id: "ceremonia-dorada",
    nombre: "Ceremonia Dorada",
    config: {
      ...CONFIG_PLANTILLA_PREDETERMINADA,
      fondoColor: "#fffcf4",
      fondoDegradado: true,
      fondoColorSecundario: "#f7ecd2",
      marcoEstilo: "esquinas",
      marcoGrosorMm: 2.6,
      colorPrimario: "#8a5a14",
      colorSecundario: "#4c1763",
      fuenteTitulo: '"Palatino Linotype", "Book Antiqua", Palatino, serif',
      colorTexto: "#2c1d0b",
      marcaAguaActiva: true,
      marcaAguaTexto: "HONOR Y GRATITUD",
      marcaAguaColor: "#8a5a14",
      marcaAguaOpacidad: 0.06,
      tituloPrincipal: "Certificado de Honor",
      firma1Nombre: "Dirección Ejecutiva",
      firma1Cargo: "Lumbreras de Amor ONG",
      firma2Nombre: "Coordinación de Programas",
      firma2Cargo: "Guatemala",
    },
  },
  {
    id: "moderno-minimal",
    nombre: "Moderno Minimalista",
    config: {
      ...CONFIG_PLANTILLA_PREDETERMINADA,
      margenExteriorMm: 12,
      margenInteriorMm: 22,
      alineacion: "left",
      fondoColor: "#ffffff",
      fondoDegradado: false,
      marcoEstilo: "simple",
      marcoGrosorMm: 1.4,
      colorPrimario: "#047c8d",
      colorSecundario: "#4c1763",
      fuenteTitulo: '"Saira Variable", "Trebuchet MS", sans-serif',
      fuenteCuerpo: '"Inter Variable", "Helvetica Neue", Arial, sans-serif',
      colorTexto: "#0f172a",
      tituloPrincipal: "Reconocimiento",
      textoIntroduccion: "Otorgado oficialmente a",
      firma1Nombre: "Dirección General",
      firma1Cargo: "Lumbreras de Amor ONG",
    },
  },
  {
    id: "comunitario",
    nombre: "Fresco Comunitario",
    config: {
      ...CONFIG_PLANTILLA_PREDETERMINADA,
      fondoColor: "#f3fbfa",
      fondoDegradado: true,
      fondoColorSecundario: "#f8f2fb",
      marcoEstilo: "punteado",
      marcoGrosorMm: 1.6,
      colorPrimario: "#047c8d",
      colorSecundario: "#7a2a9c",
      fuenteTitulo: '"Trebuchet MS", "Segoe UI", sans-serif',
      colorTexto: "#102a33",
      marcaAguaActiva: true,
      marcaAguaTexto: "LUMBRERAS DE AMOR",
      marcaAguaColor: "#047c8d",
      marcaAguaOpacidad: 0.05,
      tituloPrincipal: "Diploma de Participación",
    },
  },
];

function escapar(v: string): string {
  return v
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cssMarco(c: PlantillaDiplomaConfig): string {
  const m = `${c.margenExteriorMm}mm`;
  const g = `${c.marcoGrosorMm}mm`;
  switch (c.marcoEstilo) {
    case "ninguno":
      return ".marco { display: none; }";
    case "simple":
      return `.marco { position: absolute; inset: ${m}; border: ${g} solid ${c.colorPrimario}; pointer-events: none; }`;
    case "punteado":
      return `.marco { position: absolute; inset: ${m}; border: ${g} dashed ${c.colorPrimario}; pointer-events: none; }
  .marco::after { content: ""; position: absolute; inset: 2.5mm; border: 0.45mm solid ${c.colorSecundario}; }`;
    case "esquinas":
      return `.marco { position: absolute; inset: ${m}; pointer-events: none; }
  .marco::before, .marco::after { content: ""; position: absolute; inset: 0; }
  .marco::before {
    background:
      linear-gradient(${c.colorPrimario}, ${c.colorPrimario}) left top / 22mm ${g} no-repeat,
      linear-gradient(${c.colorPrimario}, ${c.colorPrimario}) left top / ${g} 22mm no-repeat,
      linear-gradient(${c.colorPrimario}, ${c.colorPrimario}) right top / 22mm ${g} no-repeat,
      linear-gradient(${c.colorPrimario}, ${c.colorPrimario}) right top / ${g} 22mm no-repeat,
      linear-gradient(${c.colorPrimario}, ${c.colorPrimario}) left bottom / 22mm ${g} no-repeat,
      linear-gradient(${c.colorPrimario}, ${c.colorPrimario}) left bottom / ${g} 22mm no-repeat,
      linear-gradient(${c.colorPrimario}, ${c.colorPrimario}) right bottom / 22mm ${g} no-repeat,
      linear-gradient(${c.colorPrimario}, ${c.colorPrimario}) right bottom / ${g} 22mm no-repeat;
  }
  .marco::after { inset: 3mm; border: 0.4mm solid ${c.colorSecundario}; opacity: 0.7; }`;
    case "doble":
    default:
      return `.marco { position: absolute; inset: ${m}; border: ${g} solid ${c.colorPrimario}; pointer-events: none; }
  .marco::after { content: ""; position: absolute; inset: 2.6mm; border: 0.55mm solid ${c.colorSecundario}; }`;
  }
}

export function compilarConfigPlantillaAHtml(raw: Partial<PlantillaDiplomaConfig>): string {
  const c: PlantillaDiplomaConfig = { ...CONFIG_PLANTILLA_PREDETERMINADA, ...raw, version: 1 };
  const bg = c.fondoDegradado
    ? `linear-gradient(135deg, ${c.fondoColor} 0%, ${c.fondoColorSecundario} 100%)`
    : c.fondoColor;

  const alignItems = c.alineacion === "left" ? "flex-start" : c.alineacion === "right" ? "flex-end" : "center";
  const padY = `${c.margenExteriorMm + c.margenInteriorMm * 0.65}mm`;
  const padX = `${c.margenExteriorMm + c.margenInteriorMm}mm`;

  const firmas: Array<{ nombre: string; cargo: string }> = [];
  if (c.firma1Nombre || c.firma1Cargo) firmas.push({ nombre: c.firma1Nombre, cargo: c.firma1Cargo });
  if (c.firma2Nombre || c.firma2Cargo) firmas.push({ nombre: c.firma2Nombre, cargo: c.firma2Cargo });

  const bloqueFirmas = firmas.length
    ? `<div class="firmas">${firmas
        .map(
          (f) =>
            `<div class="firma"><div class="firma-linea"></div><div class="firma-nombre">${escapar(f.nombre)}</div>${
              f.cargo ? `<div class="firma-cargo">${escapar(f.cargo)}</div>` : ""
            }</div>`
        )
        .join("")}</div>`
    : "";

  const bloqueFondoImg = c.fondoImagen
    ? `<img class="fondo-img" src="${c.fondoImagen}" alt="" aria-hidden="true" />`
    : "";

  const bloqueMarcaAgua =
    c.marcaAguaActiva && c.marcaAguaTexto
      ? `<div class="marca-agua" aria-hidden="true">${escapar(c.marcaAguaTexto)}</div>`
      : "";

  const bloqueEmblema = c.mostrarEmblema
    ? `<svg class="llama" viewBox="0 0 24 24" fill="none" stroke="${c.colorPrimario}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5c.8 3.2-1.6 4.6-3 6.8-1.6 2.4-1.2 5.2.6 6.6.2-1.4 1-2.4 2-3 0 2 1.6 2.6 1.6 4.2 0 1.2-.8 2-1.8 2.4 3.4.2 5.6-1.8 5.6-4.8 0-3.6-3.6-5.6-3.6-9.2 0-1.2-.4-2.4-1.4-3z"/></svg>`
    : "";

  const bloqueCodigo = c.mostrarCodigo ? `<div class="codigo">{{codigo}}</div>` : "";

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>{{titulo}} · {{nombre}}</title>
<style>
  @page { size: A4 landscape; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 100%; height: 100%; }
  body {
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
    background: #f1ecf4; font-family: ${c.fuenteCuerpo}; color: ${c.colorTexto};
    display: flex; align-items: center; justify-content: center;
  }
  .diploma {
    position: relative; width: 297mm; height: 210mm; max-width: 100vw; max-height: 100vh;
    aspect-ratio: 297 / 210; background: ${bg}; overflow: hidden;
  }
  .fondo-img {
    position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
    opacity: ${c.fondoImagenOpacidad}; pointer-events: none;
  }
  .marca-agua {
    position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
    font-family: ${c.fuenteTitulo}; font-size: ${c.marcaAguaTamanoMm}mm; font-weight: 700;
    letter-spacing: 2mm; color: ${c.marcaAguaColor}; opacity: ${c.marcaAguaOpacidad};
    transform: rotate(${c.marcaAguaRotacion}deg); pointer-events: none; user-select: none;
    white-space: nowrap; text-align: center;
  }
  ${cssMarco(c)}
  .contenido {
    position: relative; z-index: 1; height: 100%; display: flex; flex-direction: column;
    align-items: ${alignItems}; justify-content: center; text-align: ${c.alineacion};
    padding: ${padY} ${padX}; gap: 3.8mm;
  }
  .org {
    font-family: ${c.fuenteCuerpo}; font-size: 4mm; font-weight: 600;
    letter-spacing: 1.2mm; text-transform: uppercase; color: ${c.colorPrimario};
  }
  .llama { width: 13mm; height: 13mm; }
  h1 {
    font-family: ${c.fuenteTitulo}; font-size: ${c.tamanoTituloMm}mm; font-weight: 500;
    letter-spacing: 0.8mm; color: ${c.colorPrimario}; line-height: 1.08;
  }
  .otorga { font-family: ${c.fuenteTitulo}; font-style: italic; font-size: ${Math.max(3.8, c.tamanoCuerpoMm)}mm; opacity: 0.82; }
  .nombre {
    font-family: ${c.fuenteTitulo}; font-size: ${c.tamanoNombreMm}mm; line-height: 1.12;
    padding: 0 6mm 2mm; border-bottom: 0.55mm solid ${c.colorSecundario}; min-width: 135mm;
    color: ${c.colorTexto};
  }
  .titulo {
    font-family: ${c.fuenteCuerpo}; font-size: ${Math.max(4.8, c.tamanoCuerpoMm * 1.28)}mm;
    font-weight: 700; line-height: 1.25; color: ${c.colorSecundario};
  }
  .descripcion {
    font-family: ${c.fuenteCuerpo}; font-size: ${c.tamanoCuerpoMm}mm; line-height: 1.48;
    color: ${c.colorTexto}; opacity: 0.88; max-width: 195mm;
  }
  .pie {
    margin-top: 2mm; font-family: ${c.fuenteCuerpo}; font-size: ${Math.max(3.4, c.tamanoCuerpoMm * 0.84)}mm;
    opacity: 0.78;
  }
  .firmas {
    margin-top: 6mm; display: flex; justify-content: ${c.alineacion === "center" ? "center" : c.alineacion === "left" ? "flex-start" : "flex-end"};
    gap: 24mm; width: 100%;
  }
  .firma { min-width: 58mm; text-align: center; }
  .firma-linea { border-top: 0.45mm solid ${c.colorPrimario}; margin-bottom: 1.8mm; opacity: 0.75; }
  .firma-nombre { font-size: 3.6mm; font-weight: 600; color: ${c.colorTexto}; }
  .firma-cargo { font-size: 3mm; opacity: 0.72; margin-top: 0.5mm; }
  .codigo {
    position: absolute; right: ${c.margenExteriorMm + 10}mm; bottom: ${c.margenExteriorMm + 6}mm; z-index: 2;
    font-family: ${c.fuenteCuerpo}; font-size: 2.9mm; color: ${c.colorTexto}; opacity: 0.48; letter-spacing: 0.4mm;
  }
  @media screen { .diploma { box-shadow: 0 10px 40px rgba(30,10,43,.25); } }
  @media print { body { background: #fff; display: block; } .diploma { box-shadow: none; max-width: none; max-height: none; } }
</style>
</head>
<body>
  <div class="diploma">
    ${bloqueFondoImg}
    ${bloqueMarcaAgua}
    <div class="marco"></div>
    <div class="contenido">
      ${bloqueEmblema}
      ${c.encabezado ? `<div class="org">${escapar(c.encabezado)}</div>` : ""}
      <h1>${escapar(c.tituloPrincipal)}</h1>
      ${c.textoIntroduccion ? `<p class="otorga">${escapar(c.textoIntroduccion)}</p>` : ""}
      <div class="nombre">{{nombre}}</div>
      <div class="titulo">{{titulo}}</div>
      <p class="descripcion">{{descripcion}}</p>
      ${c.textoPie ? `<p class="pie">${escapar(c.textoPie)}</p>` : ""}
      ${bloqueFirmas}
    </div>
    ${bloqueCodigo}
  </div>
</body>
</html>`;
}

/** Reemplaza los marcadores {{...}} con datos de ejemplo para mostrar una vista previa realista. */
export function aplicarDatosEjemplo(
  html: string,
  ejemplo: {
    nombre?: string;
    titulo?: string;
    descripcion?: string;
    fecha_entrega?: string;
    codigo?: string;
    organizacion?: string;
  } = {}
): string {
  const valores: Record<string, string> = {
    nombre: ejemplo.nombre || "María Elena Ramírez López",
    titulo: ejemplo.titulo || "Reconocimiento al Voluntariado Destacado",
    descripcion:
      ejemplo.descripcion ||
      "Por su entrega solidaria, compromiso comunitario y apoyo constante en las jornadas de bienestar familiar.",
    fecha_entrega: ejemplo.fecha_entrega || "15 de noviembre de 2026",
    fecha_entrega_iso: "2026-11-15",
    notas: "",
    codigo: ejemplo.codigo || "DIP-2026-001",
    organizacion: ejemplo.organizacion || "Lumbreras de Amor ONG",
  };
  return html.replace(/\{\{\s*([a-z_]+)\s*\}\}/gi, (_m, clave: string) => escapar(valores[clave.toLowerCase()] ?? ""));
}
