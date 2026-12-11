// Exporta un gráfico del panel a PDF: encabezado, la imagen del gráfico (recharts dibuja en SVG) y la tabla de datos.
// jsPDF se carga recién al hacer clic, para no sumar peso a la carga inicial del panel.

export interface OpcionesPdf {
  nombreArchivo: string;
  titulo: string;
  subtitulo?: string;
  /** Contenedor del gráfico; se toma el primer <svg> de recharts que tenga adentro. */
  grafico?: HTMLElement | null;
  /** Números destacados que se muestran arriba del gráfico (por ejemplo Órdenes, Total vendido). */
  resumen?: { etiqueta: string; valor: string }[];
  columnas: string[];
  filas: (string | number)[][];
}

async function svgAPng(svg: SVGSVGElement): Promise<{ url: string; ancho: number; alto: number }> {
  const { width, height } = svg.getBoundingClientRect();
  const copia = svg.cloneNode(true) as SVGSVGElement;
  copia.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copia.setAttribute("width", String(width));
  copia.setAttribute("height", String(height));
  // Como imagen suelta no tiene acceso a las fuentes de la página: se fija una sans-serif para que no salga en Times.
  copia.setAttribute("font-family", "Helvetica, Arial, sans-serif");
  copia.querySelectorAll("text").forEach((t) => t.setAttribute("font-family", "Helvetica, Arial, sans-serif"));
  const texto = new XMLSerializer().serializeToString(copia);
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(texto);
  await img.decode();
  const escala = 2;
  const canvas = document.createElement("canvas");
  canvas.width = width * escala;
  canvas.height = height * escala;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.scale(escala, escala);
  ctx.drawImage(img, 0, 0, width, height);
  return { url: canvas.toDataURL("image/jpeg", 0.92), ancho: width, alto: height };
}

export async function descargarPdfGrafico(o: OpcionesPdf): Promise<void> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const anchoPagina = doc.internal.pageSize.getWidth();
  const margen = 15;
  const util = anchoPagina - margen * 2;

  // Encabezado con la marca
  doc.setFillColor(28, 25, 23);
  doc.rect(0, 0, anchoPagina, 22, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("EL BUEN SABOR", margen, 14);
  doc.setFillColor(242, 169, 0);
  doc.circle(margen + doc.getTextWidth("EL BUEN SABOR") + 1.6, 13.4, 0.9, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Panel de administración", anchoPagina - margen, 14, { align: "right" });

  let y = 34;
  doc.setTextColor(28, 25, 23);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(o.titulo, margen, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(110, 110, 110);
  const generado = new Date().toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" });
  doc.text([o.subtitulo, `Generado el ${generado}`].filter(Boolean).join("  ·  "), margen, y);
  y += 8;

  if (o.resumen?.length) {
    const ancho = util / o.resumen.length;
    o.resumen.forEach((r, i) => {
      const x = margen + i * ancho;
      doc.setTextColor(28, 25, 23);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text(r.valor, x, y + 5);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(110, 110, 110);
      doc.text(r.etiqueta.toUpperCase(), x, y + 10);
    });
    y += 17;
  }

  // El gráfico es el <svg> más grande: la leyenda de recharts también usa svg.recharts-surface (íconos de 14 px).
  const svg = [...(o.grafico?.querySelectorAll<SVGSVGElement>("svg.recharts-surface") ?? [])]
    .map((s) => ({ s, r: s.getBoundingClientRect() }))
    .sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height)[0]?.s;
  if (svg) {
    const png = await svgAPng(svg);
    const alto = Math.min((util * png.alto) / png.ancho, 110);
    const ancho = (alto * png.ancho) / png.alto;
    doc.addImage(png.url, "JPEG", margen, y, ancho, alto);
    y += alto + 8;
  }

  autoTable(doc, {
    startY: y,
    head: [o.columnas],
    body: o.filas,
    margin: { left: margen, right: margen },
    styles: { font: "helvetica", fontSize: 9 },
    headStyles: { fillColor: [28, 25, 23], textColor: 255 },
    alternateRowStyles: { fillColor: [246, 239, 226] },
  });

  doc.save(`${o.nombreArchivo}.pdf`);
}
