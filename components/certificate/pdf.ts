const WIDTH = 1536;
const HEIGHT = 1024;
const SCALE = 2;
// Une page de la largeur d'une feuille A4 couchée, aux proportions du certificat.
const PAGE = [841.89, 561.26];

/** Redessine le certificat affiché, texte lettre par lettre, aux positions exactes de l'écran. */
async function draw(svg: SVGSVGElement) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH * SCALE;
  canvas.height = HEIGHT * SCALE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.scale(SCALE, SCALE);
  await document.fonts.ready;
  for (const node of svg.querySelectorAll<SVGGraphicsElement>("image, rect, path, text")) {
    if (node.closest("defs")) continue;
    const style = getComputedStyle(node);
    const paint = (color: string, run: () => void, key: "fillStyle" | "strokeStyle") => {
      if (color === "none") return;
      ctx[key] = color;
      run();
    };
    ctx.lineWidth = parseFloat(style.strokeWidth) || 1;
    ctx.lineJoin = style.strokeLinejoin as CanvasLineJoin;
    if (node instanceof SVGImageElement) {
      const image = new Image();
      image.src = node.href.baseVal;
      await image.decode();
      ctx.drawImage(image, 0, 0, WIDTH, HEIGHT);
    } else if (node instanceof SVGTextElement) {
      drawText(ctx, node, style, paint);
    } else {
      const shape = node instanceof SVGPathElement ? new Path2D(node.getAttribute("d") ?? "") : new Path2D();
      if (node instanceof SVGRectElement) shape.roundRect(node.x.baseVal.value, node.y.baseVal.value, node.width.baseVal.value, node.height.baseVal.value, node.rx.baseVal.value);
      paint(style.fill, () => ctx.fill(shape), "fillStyle");
      paint(style.stroke, () => ctx.stroke(shape), "strokeStyle");
    }
  }
  return canvas;
}

type Paint = (color: string, run: () => void, key: "fillStyle" | "strokeStyle") => void;

function drawText(ctx: CanvasRenderingContext2D, node: SVGTextElement, style: CSSStyleDeclaration, paint: Paint) {
  // Le SVG réunit les espaces qui se suivent : les positions sont comptées sans eux.
  const text = (node.textContent ?? "").replace(/[ \t\n]+/g, " ").trim();
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const stretched = node.hasAttribute("textLength");
  for (let i = 0; i < Math.min(text.length, node.getNumberOfChars()); i++) {
    if (!text[i].trim()) continue;
    const at = node.getStartPositionOfChar(i);
    ctx.save();
    ctx.translate(at.x, at.y);
    ctx.rotate((node.getRotationOfChar(i) * Math.PI) / 180);
    if (stretched) ctx.scale(node.getExtentOfChar(i).width / ctx.measureText(text[i]).width, 1);
    paint(style.fill, () => ctx.fillText(text[i], 0, 0), "fillStyle");
    paint(style.stroke, () => ctx.strokeText(text[i], 0, 0), "strokeStyle");
    ctx.restore();
  }
}

/** PDF d'une seule page, remplie par l'image du certificat. */
export async function certificatePdf(svg: SVGSVGElement): Promise<Blob> {
  const canvas = await draw(svg);
  const photo = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.93));
  if (!photo) throw new Error("image");
  const page = `q ${PAGE[0]} 0 0 ${PAGE[1]} 0 0 cm /I Do Q`;
  const objects: BlobPart[][] = [
    ["<</Type/Catalog/Pages 2 0 R>>"],
    ["<</Type/Pages/Kids[3 0 R]/Count 1>>"],
    [`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${PAGE[0]} ${PAGE[1]}]/Resources<</XObject<</I 5 0 R>>>>/Contents 4 0 R>>`],
    [`<</Length ${page.length}>>stream\n${page}\nendstream`],
    [`<</Type/XObject/Subtype/Image/Width ${canvas.width}/Height ${canvas.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${photo.size}>>stream\n`, photo, "\nendstream"],
  ];
  const parts: BlobPart[] = ["%PDF-1.4\n"];
  const size = (list: BlobPart[]) => new Blob(list).size;
  const starts: number[] = [];
  for (const [i, body] of objects.entries()) {
    starts.push(size(parts));
    parts.push(`${i + 1} 0 obj\n`, ...body, "\nendobj\n");
  }
  const table = size(parts);
  parts.push(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${starts.map((s) => `${String(s).padStart(10, "0")} 00000 n \n`).join("")}trailer<</Size ${objects.length + 1}/Root 1 0 R>>\nstartxref\n${table}\n%%EOF`);
  return new Blob(parts, { type: "application/pdf" });
}
