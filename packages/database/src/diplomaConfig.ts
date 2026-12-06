// Configuración visual estructurada (JSON) para plantillas de diplomas y su compilador a HTML A4 horizontal.

export type EstiloMarco = "doble" | "simple" | "punteado" | "esquinas" | "ninguno";
export type AlineacionTexto = "center" | "left" | "right";

export interface PlantillaDiplomaConfig {
  version: 1;
  // Márgenes y disposición
  margenExteriorMm: number; // distancia del marco al borde de la hoja (4 - 25)
  margenInteriorMm: number; // padding interior del contenido (8 - 36)
  alineacion: AlineacionTexto;
  // Fondo
  fondoColor: string;
  fondoDegradado: boolean;
  fondoColorSecundario: string;
  fondoImagen: string; // data:image/(png|jpeg|webp);base64,... o vacío
  fondoImagenOpacidad: number; // 0.05 - 1
  // Marco
  marcoEstilo: EstiloMarco;
  marcoGrosorMm: number; // 0.5 - 5
  colorPrimario: string;
  colorSecundario: string;
  // Tipografía
  fuenteTitulo: string;
  fuenteCuerpo: string;
  tamanoTituloMm: number; // 9 - 22
  tamanoNombreMm: number; // 8 - 18
  tamanoCuerpoMm: number; // 3.5 - 7
  colorTexto: string;
  // Marca de agua
  marcaAguaActiva: boolean;
  marcaAguaTexto: string;
  marcaAguaColor: string;
  marcaAguaOpacidad: number; // 0.02 - 0.35
  marcaAguaTamanoMm: number; // 12 - 42
  marcaAguaRotacion: number; // -60 a 60
  // Contenido y elementos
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

const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const DATA_IMG_RE = /^data:image\/(?:png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;
const FUENTES_VALIDAS = new Set<string>(FUENTES_DISPONIBLES.map((f) => f.id));
const MARCOS_VALIDOS = new Set<EstiloMarco>(["doble", "simple", "punteado", "esquinas", "ninguno"]);
const ALINEACIONES_VALIDAS = new Set<AlineacionTexto>(["center", "left", "right"]);

function clamp(valor: unknown, min: number, max: number, fallback: number): number {
  const n = typeof valor === "number" ? valor : Number(valor);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function colorHex(valor: unknown, fallback: string): string {
  return typeof valor === "string" && HEX_RE.test(valor.trim()) ? valor.trim() : fallback;
}

function textoLimpio(valor: unknown, fallback: string, maxLen = 180): string {
  if (typeof valor !== "string") return fallback;
  return valor.trim().slice(0, maxLen);
}

function fuenteSegura(valor: unknown, fallback: string): string {
  return typeof valor === "string" && FUENTES_VALIDAS.has(valor) ? valor : fallback;
}

function imagenSegura(valor: unknown): string {
  if (typeof valor !== "string") return "";
  const limpia = valor.trim();
  if (!limpia) return "";
  // Límite de ~350 KB en base64 para mantener liviana la BD SQLite
  if (limpia.length > 360 * 1024) return "";
  return DATA_IMG_RE.test(limpia) ? limpia : "";
}

/** Normaliza y valida un objeto de configuración de plantilla (con valores seguros por defecto). */
export function normalizarConfigPlantilla(raw: unknown): PlantillaDiplomaConfig {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const def = CONFIG_PLANTILLA_PREDETERMINADA;

  return {
    version: 1,
    margenExteriorMm: clamp(obj.margenExteriorMm, 4, 25, def.margenExteriorMm),
    margenInteriorMm: clamp(obj.margenInteriorMm, 8, 36, def.margenInteriorMm),
    alineacion: ALINEACIONES_VALIDAS.has(obj.alineacion as AlineacionTexto)
      ? (obj.alineacion as AlineacionTexto)
      : def.alineacion,
    fondoColor: colorHex(obj.fondoColor, def.fondoColor),
    fondoDegradado: Boolean(obj.fondoDegradado),
    fondoColorSecundario: colorHex(obj.fondoColorSecundario, def.fondoColorSecundario),
    fondoImagen: imagenSegura(obj.fondoImagen),
    fondoImagenOpacidad: clamp(obj.fondoImagenOpacidad, 0.05, 1, def.fondoImagenOpacidad),
    marcoEstilo: MARCOS_VALIDOS.has(obj.marcoEstilo as EstiloMarco)
      ? (obj.marcoEstilo as EstiloMarco)
      : def.marcoEstilo,
    marcoGrosorMm: clamp(obj.marcoGrosorMm, 0.5, 5, def.marcoGrosorMm),
    colorPrimario: colorHex(obj.colorPrimario, def.colorPrimario),
    colorSecundario: colorHex(obj.colorSecundario, def.colorSecundario),
    fuenteTitulo: fuenteSegura(obj.fuenteTitulo, def.fuenteTitulo),
    fuenteCuerpo: fuenteSegura(obj.fuenteCuerpo, def.fuenteCuerpo),
    tamanoTituloMm: clamp(obj.tamanoTituloMm, 9, 22, def.tamanoTituloMm),
    tamanoNombreMm: clamp(obj.tamanoNombreMm, 8, 18, def.tamanoNombreMm),
    tamanoCuerpoMm: clamp(obj.tamanoCuerpoMm, 3.5, 7, def.tamanoCuerpoMm),
    colorTexto: colorHex(obj.colorTexto, def.colorTexto),
    marcaAguaActiva: Boolean(obj.marcaAguaActiva),
    marcaAguaTexto: textoLimpio(obj.marcaAguaTexto, def.marcaAguaTexto, 80),
    marcaAguaColor: colorHex(obj.marcaAguaColor, def.marcaAguaColor),
    marcaAguaOpacidad: clamp(obj.marcaAguaOpacidad, 0.02, 0.35, def.marcaAguaOpacidad),
    marcaAguaTamanoMm: clamp(obj.marcaAguaTamanoMm, 12, 42, def.marcaAguaTamanoMm),
    marcaAguaRotacion: clamp(obj.marcaAguaRotacion, -60, 60, def.marcaAguaRotacion),
    mostrarEmblema: obj.mostrarEmblema === undefined ? def.mostrarEmblema : Boolean(obj.mostrarEmblema),
    mostrarCodigo: obj.mostrarCodigo === undefined ? def.mostrarCodigo : Boolean(obj.mostrarCodigo),
    encabezado: textoLimpio(obj.encabezado, def.encabezado, 120),
    tituloPrincipal: textoLimpio(obj.tituloPrincipal, def.tituloPrincipal, 100) || def.tituloPrincipal,
    textoIntroduccion: textoLimpio(obj.textoIntroduccion, def.textoIntroduccion, 140),
    textoPie: textoLimpio(obj.textoPie, def.textoPie, 140),
    firma1Nombre: textoLimpio(obj.firma1Nombre, "", 80),
    firma1Cargo: textoLimpio(obj.firma1Cargo, "", 80),
    firma2Nombre: textoLimpio(obj.firma2Nombre, "", 80),
    firma2Cargo: textoLimpio(obj.firma2Cargo, "", 80),
  };
}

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

/** Compila una configuración visual de plantilla a un documento HTML A4 horizontal listo para imprimir o exportar a PDF. */
export function compilarConfigPlantillaAHtml(raw: Partial<PlantillaDiplomaConfig>): string {
  const c = normalizarConfigPlantilla(raw);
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
