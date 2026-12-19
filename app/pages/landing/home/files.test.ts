import JSZip from "jszip";
import { describe, expect, it } from "vitest";

import { buildPdf, buildZip, crc32 } from "./files";

const text = (value: string): Uint8Array => new TextEncoder().encode(value);
const read = async (blob: Blob): Promise<Uint8Array> =>
  new Uint8Array(await blob.arrayBuffer());
const latin1 = (data: Uint8Array): string =>
  new TextDecoder("latin1").decode(data);

describe("crc32", () => {
  it("matches the standard check value", () => {
    expect(crc32(text("123456789"))).toBe(0xcbf43926);
  });

  it("is zero for empty input", () => {
    expect(crc32(new Uint8Array())).toBe(0);
  });
});

describe("buildZip", () => {
  it("writes stored entries that a ZIP reader can open", async () => {
    const entries = [
      { name: "Slide-1920x1080.png", data: text("slide bytes") },
      { name: "Post-1080x1080.png", data: text("post") },
      {
        name: "Story-1080x1920.png",
        data: new Uint8Array([0, 255, 7, 80, 75]),
      },
    ];

    const blob = buildZip(entries, new Date(2026, 11, 19));
    const zip = await JSZip.loadAsync(await read(blob), { checkCRC32: true });

    expect(blob.type).toBe("application/zip");
    expect(Object.keys(zip.files)).toEqual(entries.map((e) => e.name));
    for (const entry of entries) {
      const data = await zip.file(entry.name)?.async("uint8array");
      expect(data).toEqual(entry.data);
    }
  });

  it("produces a valid empty archive", async () => {
    const zip = await JSZip.loadAsync(await read(buildZip([])));
    expect(Object.keys(zip.files)).toEqual([]);
  });
});

describe("buildPdf", () => {
  const pages = [text("JPEG-ONE"), text("JPEG-TWO-LONGER"), text("3")];

  it("emits one page and one image per input", async () => {
    const blob = buildPdf(pages);
    const body = latin1(await read(blob));

    expect(blob.type).toBe("application/pdf");
    expect(body.startsWith("%PDF-1.4\n")).toBe(true);
    expect(body.trimEnd().endsWith("%%EOF")).toBe(true);
    expect(body).toContain("/Type /Pages /Count 3 /Kids [3 0 R 6 0 R 9 0 R]");
    expect(body.match(/\/Type \/Page \//g)).toHaveLength(3);
    expect(body.match(/\/Subtype \/Image/g)).toHaveLength(3);
    expect(body).toContain("/Length 15 >>\nstream\nJPEG-TWO-LONGER\nendstream");
  });

  it("writes a cross-reference table whose offsets point at each object", async () => {
    const data = await read(buildPdf(pages));
    const body = latin1(data);

    const xrefAt = Number(/startxref\n(\d+)\n%%EOF/.exec(body)?.[1]);
    expect(body.slice(xrefAt, xrefAt + 4)).toBe("xref");

    const rows = body
      .slice(xrefAt)
      .split("\n")
      .filter((line) => / 00000 n $/.test(line));
    expect(rows).toHaveLength(11);
    rows.forEach((row, i) => {
      const offset = Number(row.slice(0, 10));
      const header = latin1(data.slice(offset, offset + 12));
      expect(header.startsWith(`${i + 1} 0 obj`)).toBe(true);
    });
  });
});
