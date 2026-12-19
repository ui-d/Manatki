/**
 * Canvas renderer for the sample designs.
 *
 * The editor preview, presenter view, slide reader and downloads all draw
 * through here, so an edit in the playground carries through everywhere.
 * `art.png` and `inside.png` are 2×2 sprite sheets; their geometry must stay
 * intact.
 */
import { FONTS, SCHEMES, SIZES, type Design, type HomeProject } from "./data";

export interface ArtImages {
  cover: HTMLImageElement;
  inside: HTMLImageElement;
  pace: HTMLImageElement;
}

export interface ArtLoader {
  images: ArtImages;
  ready: Promise<void>;
}

export interface HomeRenderer {
  cover(
    design: Design,
    project: HomeProject,
    format?: number,
    canvas?: HTMLCanvasElement,
    scale?: number,
  ): HTMLCanvasElement;
  page(
    design: Design,
    project: HomeProject,
    n: number,
    scale?: number,
  ): HTMLCanvasElement;
}

const PLACEHOLDER_TITLE = "Your headline";

export function loadArt(assetBase: string): ArtLoader {
  const load = (file: string): [HTMLImageElement, Promise<void>] => {
    const image = new Image();
    const ready = new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error(`Failed to load ${file}`));
    });
    image.src = `${assetBase}/${file}`;
    return [image, ready];
  };
  const [cover, coverReady] = load("art.png");
  const [inside, insideReady] = load("inside.png");
  const [pace, paceReady] = load("pace.png");
  return {
    images: { cover, inside, pace },
    ready: Promise.all([coverReady, insideReady, paceReady]).then(() => {}),
  };
}

function context(
  format: number,
  canvas: HTMLCanvasElement = document.createElement("canvas"),
  scale = 1,
): CanvasRenderingContext2D {
  const [w, h] = SIZES[format];
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is not available");
  ctx.scale(scale, scale);
  return ctx;
}

function setType(
  ctx: CanvasRenderingContext2D,
  size: number,
  font = 0,
  heavy = false,
): void {
  const style = heavy
    ? "bold "
    : font === 1
      ? "italic "
      : font === 2
        ? "bold "
        : "";
  ctx.font = `${style}${size}px ${FONTS[font]}`;
  ctx.letterSpacing = `${size > 58 ? -size * 0.055 : 0}px`;
}

function fitTitle(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  startSize: number,
  maxWidth: number,
  maxHeight: number,
  font: number,
): void {
  let size = startSize;
  let lines: string[];
  do {
    setType(ctx, size, font, font === 0);
    lines = [""];
    for (const word of text.split(/\s+/)) {
      const last = lines[lines.length - 1];
      const joined = `${last} ${word}`.trim();
      if (ctx.measureText(joined).width > maxWidth && last) lines.push(word);
      else lines[lines.length - 1] = joined;
    }
    const fits =
      lines.length * size <= maxHeight &&
      lines.every((line) => ctx.measureText(line).width <= maxWidth);
    if (fits) break;
    size -= 3;
  } while (size > 24);
  ctx.textBaseline = "middle";
  lines.forEach((line, j) =>
    ctx.fillText(line, x, y + (j - (lines.length - 1) / 2) * size, maxWidth),
  );
}

export function createRenderer(images: ArtImages): HomeRenderer {
  function artwork(
    ctx: CanvasRenderingContext2D,
    id: number,
    x: number,
    y: number,
    w: number,
    h: number,
    secondary = false,
  ): void {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    if (id === 4) {
      ctx.fillStyle = secondary ? "#071044" : "#153ef7";
      ctx.fillRect(x, y, w, h);
      ctx.translate(
        x + w * (secondary ? 0.3 : 0.65),
        y + h * (secondary ? 0.7 : 0.45),
      );
      ctx.rotate(secondary ? -0.7 : 0.5);
      ctx.strokeStyle = "#7bf4ff";
      ctx.lineWidth = w * 0.004;
      for (let i = 1; i < 76; i++) {
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          i * w * 0.021,
          i * w * 0.012,
          i * 0.012,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }
    } else {
      const img = secondary ? images.inside : images.cover;
      if (img.naturalWidth) {
        const k = img.naturalWidth / 2;
        const sx = k * (id % 2) + 3;
        const sy = k * Math.floor(id / 2) + 3;
        const scale = Math.max(w, h) / (k - 6);
        const width = w / scale;
        const height = h / scale;
        ctx.drawImage(
          img,
          sx + (k - 6 - width) / 2,
          sy + (k - 6 - height) / 2,
          width,
          height,
          x,
          y,
          w,
          h,
        );
      }
    }
    ctx.restore();
  }

  function paceCover(
    ctx: CanvasRenderingContext2D,
    design: Design,
    project: HomeProject,
    w: number,
    h: number,
  ): void {
    ctx.drawImage(images.pace, 0, 0, w, h);
    ctx.fillStyle = "white";
    ctx.font = "italic 900 88px Arial";
    ctx.letterSpacing = "-6px";
    ctx.fillText(project.name.toUpperCase(), 236, 170);
    ctx.save();
    ctx.transform(1, 0, -0.7, 1, 160, 108);
    for (let i = 0; i < 3; i++) ctx.fillRect(32 * i, 0, 23, 61);
    ctx.restore();
    setType(ctx, 35, 2);
    ctx.fillText(`${project.format.toUpperCase()}   /   2026`, 110, 965);
    if (design.title === "Built for speed." && design.fonts === 0) {
      ctx.font = "italic bold 218px Arial";
      ctx.letterSpacing = "-15px";
      ctx.fillText("Built for", 100, 548);
      ctx.fillText("speed.", 100, 738);
    } else {
      const title = design.title.trim() || PLACEHOLDER_TITLE;
      fitTitle(ctx, title, 100, 540, 196, 1050, 600, design.fonts);
    }
  }

  function cover(
    design: Design,
    project: HomeProject,
    format = 0,
    canvas?: HTMLCanvasElement,
    scale = 1,
  ): HTMLCanvasElement {
    const ctx = context(format, canvas, scale);
    const [w, h] = SIZES[format];
    const [bg, ink] = SCHEMES[design.palette];
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    const isPaceOriginal =
      format === 0 &&
      design.images === 1 &&
      design.palette === 1 &&
      images.pace.naturalWidth > 0;
    if (isPaceOriginal) {
      paceCover(ctx, design, project, w, h);
      return ctx.canvas;
    }
    const r = [465, 290, 475][format];
    const x = [1390, 810, 540][format];
    const y = [540, 845, 1310][format];
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();
    artwork(ctx, design.images, x - r, y - r, 2 * r, 2 * r);
    ctx.restore();
    ctx.fillStyle = ink;
    const pad = format ? 72 : 105;
    setType(ctx, format ? 46 : 58, 0, true);
    ctx.fillText(`///  ${project.name}`, pad, pad + 36);
    setType(ctx, format ? 23 : 28, 0, true);
    ctx.fillText(`${project.format.toUpperCase()}   /   2026`, pad, h - pad);
    fitTitle(
      ctx,
      design.title.trim() || PLACEHOLDER_TITLE,
      pad,
      [540, 365, 520][format],
      format === 1 ? 138 : 180,
      format ? 935 : 760,
      [560, 350, 520][format],
      design.fonts,
    );
    return ctx.canvas;
  }

  function page(
    design: Design,
    project: HomeProject,
    n: number,
    scale = 1,
  ): HTMLCanvasElement {
    if (n === 0) return cover(design, project, 0, undefined, scale);
    const ctx = context(0, undefined, scale);
    const [bg, ink, accent] = SCHEMES[design.palette];
    const inverted = n === 1 || n === 4;
    const base = inverted ? ink : bg;
    const text = inverted ? bg : ink;
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 1920, 1080);
    ctx.fillStyle = text;
    setType(ctx, 36, 0, true);
    ctx.fillText(`${project.name}    /    ${project.labels[n]}`, 100, 114);
    const pair = (
      lines: readonly string[],
      y: number,
      size: number,
      maxWidth: number,
    ): void => {
      setType(ctx, size, design.fonts, design.fonts === 0);
      lines.forEach((line, i) =>
        ctx.fillText(line, 96, y + i * size, maxWidth),
      );
    };
    if (n === 1) {
      ctx.strokeStyle = bg;
      ctx.lineWidth = 7;
      for (let j = 0; j < 20; j++) {
        ctx.beginPath();
        ctx.ellipse(1770, 554, 208 + j * 16, 704, j * 0.047, 0, Math.PI * 2);
        ctx.stroke();
      }
      pair(project.idea, 500, 174, 1130);
    } else if (n === 2) {
      artwork(ctx, design.images, 925, 0, 995, 1080, true);
      pair(project.concept, 493, 136, 755);
      ctx.fillRect(100, 820, 685, 3);
      setType(ctx, 31, 0, true);
      ctx.fillText(project.format.toUpperCase(), 100, 884);
    } else if (n === 3) {
      project.points.forEach(([key, desc], i) => {
        const y = 257 + i * 227;
        ctx.fillStyle = text;
        ctx.fillRect(100, y, 1710, 2);
        setType(ctx, 80, design.fonts);
        ctx.fillText(key, 100, y + 140, 545);
        setType(ctx, 42);
        ctx.fillText(desc, 720, y + 129, 1080);
      });
    } else {
      pair(project.finale, 446, 147, 895);
      setType(ctx, 38);
      ctx.fillText(project.note, 102, 830, 870);
      ctx.save();
      ctx.translate(1432, 540);
      ctx.rotate(0.1);
      ctx.fillStyle = accent;
      ctx.fillRect(-314, -368, 706, 814);
      artwork(ctx, design.images, -367, -400, 706, 814);
      ctx.restore();
    }
    ctx.fillStyle = text;
    setType(ctx, 28, 2);
    ctx.fillText(`0${n + 1}   /   05`, 100, 998);
    return ctx.canvas;
  }

  return { cover, page };
}
