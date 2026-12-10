import {
  MAX_CATALOG_PDF_BYTES,
  MAX_IMAGE_BYTES,
  catalogFileProblem,
  imageFileProblem,
  sniffImageType,
} from "@/lib/media/imageFile";

const bytes = (...b: number[]) => new Uint8Array(b);
const text = (s: string) => new Uint8Array(Array.from(s).map((c) => c.charCodeAt(0)));

describe("sniffImageType", () => {
  it("recognises JPEG, PNG and WebP by their first bytes", () => {
    expect(sniffImageType(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe("jpeg");
    expect(sniffImageType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe("png");
    expect(sniffImageType(text("RIFF....WEBP"))).toBe("webp");
    expect(sniffImageType(text("GIF89a......"))).toBe("gif");
  });
  it("rejects text and SVG", () => {
    expect(sniffImageType(text("not an image"))).toBeNull();
    expect(sniffImageType(text("<svg xmlns="))).toBeNull();
    expect(sniffImageType(bytes())).toBeNull();
  });
});

describe("imageFileProblem", () => {
  const jpeg = bytes(0xff, 0xd8, 0xff, 0xe0);
  it("accepts a normal photo", () => expect(imageFileProblem("a.jpg", 1000, jpeg)).toBeNull());
  it("names an empty file", () => expect(imageFileProblem("a.jpg", 0, jpeg)).toMatch(/is empty/));
  it("names a file over 25 MB", () =>
    expect(imageFileProblem("big.jpg", MAX_IMAGE_BYTES + 1, jpeg)).toMatch(/larger than 25 MB/));
  it("names a renamed text file", () =>
    expect(imageFileProblem("fake.jpg", 20, text("hello world text"))).toMatch(/not a real photo/));
});

describe("catalogFileProblem", () => {
  const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31]);
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const text = new Uint8Array([0x68, 0x65, 0x6c, 0x6c, 0x6f]);
  it("accepts a real PDF and a real photo", () => {
    expect(catalogFileProblem("menu.pdf", 2000, pdf)).toBeNull();
    expect(catalogFileProblem("menu.png", 2000, png)).toBeNull();
  });
  it("refuses a PDF over 10 MB, an empty file and anything else", () => {
    expect(catalogFileProblem("big.pdf", MAX_CATALOG_PDF_BYTES + 1, pdf)).toMatch(
      /larger than 10 MB/,
    );
    expect(catalogFileProblem("empty.pdf", 0, pdf)).toMatch(/empty/);
    expect(catalogFileProblem("notes.pdf", 2000, text)).toMatch(/not a PDF or a photo/);
  });
});
