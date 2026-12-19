/**
 * Tiny in-browser PDF and ZIP writers for the sample downloads.
 *
 * The demo only needs "one JPEG per page" PDFs and "stored PNG" ZIPs, so both
 * are written by hand instead of pulling the app's export libraries into the
 * marketing bundle.
 */

const encoder = new TextEncoder();
const bytes = (text: string): Uint8Array => encoder.encode(text);

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: "image/png" | "image/jpeg",
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Encoding failed"))),
      type,
      0.94,
    );
  });
}

export async function canvasToBytes(
  canvas: HTMLCanvasElement,
  type: "image/png" | "image/jpeg",
): Promise<Uint8Array> {
  const blob = await canvasToBlob(canvas, type);
  return new Uint8Array(await blob.arrayBuffer());
}

export function saveBlob(blob: Blob, filename: string): void {
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/**
 * Build a PDF with one 1920×1080 JPEG per page. Each page has one image
 * object and a page-sized drawing instruction.
 */
export function buildPdf(images: readonly Uint8Array[]): Blob {
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let length = 0;

  const write = (value: string | Uint8Array): void => {
    const data = typeof value === "string" ? bytes(value) : value;
    chunks.push(data);
    length += data.length;
  };
  const object = (id: number, body: string, stream?: Uint8Array): void => {
    offsets[id] = length;
    write(`${id} 0 obj\n<< ${body}`);
    if (stream) {
      write(` /Length ${stream.length} >>\nstream\n`);
      write(stream);
      write("\nendstream");
    } else {
      write(" >>");
    }
    write("\nendobj\n");
  };

  write("%PDF-1.4\n%âãÏÓ\n");
  object(1, "/Type /Catalog /Pages 2 0 R");
  const kids = images.map((_, i) => `${i * 3 + 3} 0 R`).join(" ");
  object(2, `/Type /Pages /Count ${images.length} /Kids [${kids}]`);
  images.forEach((data, i) => {
    const id = 3 + i * 3;
    object(
      id,
      `/Type /Page /Parent 2 0 R /MediaBox [0 0 960 540] /Resources << /XObject << /Im ${id + 1} 0 R >> >> /Contents ${id + 2} 0 R`,
    );
    object(
      id + 1,
      "/Type /XObject /Subtype /Image /Width 1920 /Height 1080 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode",
      data,
    );
    object(id + 2, "", bytes("q 960 0 0 540 0 0 cm /Im Do Q"));
  });

  const xref = length;
  write(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  offsets
    .slice(1)
    .forEach((n) => write(`${String(n).padStart(10, "0")} 00000 n \n`));
  write(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`,
  );
  return new Blob(chunks as BlobPart[], { type: "application/pdf" });
}

const CRC_TABLE: readonly number[] = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  return c >>> 0;
});

export function crc32(data: Uint8Array): number {
  let crc = -1;
  for (const byte of data) crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ byte) & 255];
  return ~crc >>> 0;
}

export interface ZipEntry {
  name: string;
  data: Uint8Array;
}

/** Build a ZIP of stored (uncompressed) entries — PNGs are already packed. */
export function buildZip(entries: readonly ZipEntry[], now = new Date()): Blob {
  const word = (n: number): number[] => [n & 255, (n >>> 8) & 255];
  const dword = (n: number): number[] => [...word(n), ...word(n >>> 16)];
  const date =
    ((now.getFullYear() - 1980) << 9) |
    ((now.getMonth() + 1) << 5) |
    now.getDate();

  const files: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let position = 0;
  let directorySize = 0;

  for (const entry of entries) {
    const name = bytes(entry.name);
    const size = entry.data.length;
    const common = [
      ...word(20),
      ...word(0),
      ...word(0),
      ...word(0),
      ...word(date),
      ...dword(crc32(entry.data)),
      ...dword(size),
      ...dword(size),
      ...word(name.length),
      ...word(0),
    ];
    const local = Uint8Array.of(...dword(0x04034b50), ...common, ...name);
    const central = Uint8Array.of(
      ...dword(0x02014b50),
      ...word(20),
      ...common,
      ...word(0),
      ...word(0),
      ...word(0),
      ...dword(0),
      ...dword(position),
      ...name,
    );
    files.push(local, entry.data);
    directory.push(central);
    position += local.length + size;
    directorySize += central.length;
  }

  const end = Uint8Array.of(
    ...dword(0x06054b50),
    ...dword(0),
    ...word(entries.length),
    ...word(entries.length),
    ...dword(directorySize),
    ...dword(position),
    ...word(0),
  );
  return new Blob([...files, ...directory, end] as BlobPart[], {
    type: "application/zip",
  });
}
