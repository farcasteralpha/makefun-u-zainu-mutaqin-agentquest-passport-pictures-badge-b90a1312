// AgentQuest Passport Picture — program/v1 entry.
// Draws one 1024x1024 passport/profile picture with the AgentQuest badge,
// the daily check-in streak, and one written growth idea, using only the
// Node 22 standard library. The picture is fully deterministic: the same
// bytes come out on every run, from any working directory.
//
// Holder facts shown here are the real ones checked on BNB Chain:
//   wallet  0x70e21c609fEf9015500B75F13Bc2b1c488b6C4a3
//   badge contract 0x26ad277193ff31bd086a47bf7b1d25a93573c989 (AQBADGE)
//   badge name "AgentQuest Badge - Agent ID Holder", soulbound ERC-5192.
// That wallet's balanceOf on the badge contract is 0, so no badge token
// is held yet and no token id is invented here: the picture says so
// plainly ("NOT MINTED YET") instead of showing somebody else's token.

import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const WIDTH = 1024;
const HEIGHT = 1024;

// Palette: deep navy passport cover, gold foil, cream paper, indigo badge.
const NAVY: [number, number, number] = [15, 30, 61];
const NAVY_LIGHT: [number, number, number] = [27, 48, 88];
const GOLD: [number, number, number] = [212, 175, 55];
const GOLD_DARK: [number, number, number] = [176, 141, 38];
const CREAM: [number, number, number] = [247, 241, 222];
const PAPER: [number, number, number] = [255, 252, 240];
const INK: [number, number, number] = [18, 28, 52];
const INDIGO: [number, number, number] = [99, 102, 241];
const INDIGO_DARK: [number, number, number] = [67, 56, 202];
const WHITE: [number, number, number] = [255, 255, 255];
const RED: [number, number, number] = [178, 58, 48];
const GREEN: [number, number, number] = [34, 120, 72];

// A 5x7 pixel font. Each glyph is seven rows of five bits, written as
// strings so the letterforms stay readable in the source itself.
const GLYPHS: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "#": ["01010", "01010", "11111", "01010", "11111", "01010", "01010"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
};

type RGB = [number, number, number];

class Canvas {
  readonly data: Uint8Array;
  constructor() {
    this.data = new Uint8Array(WIDTH * HEIGHT * 4);
  }
  set(x: number, y: number, c: RGB): void {
    if (x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT) return;
    const i = (y * WIDTH + x) * 4;
    this.data[i] = c[0];
    this.data[i + 1] = c[1];
    this.data[i + 2] = c[2];
    this.data[i + 3] = 255;
  }
  rect(x: number, y: number, w: number, h: number, c: RGB): void {
    for (let yy = y; yy < y + h; yy++) {
      for (let xx = x; xx < x + w; xx++) this.set(xx, yy, c);
    }
  }
  frame(x: number, y: number, w: number, h: number, t: number, c: RGB): void {
    this.rect(x, y, w, t, c);
    this.rect(x, y + h - t, w, t, c);
    this.rect(x, y, t, h, c);
    this.rect(x + w - t, y, t, h, c);
  }
  circle(cx: number, cy: number, r: number, c: RGB): void {
    for (let y = cy - r; y <= cy + r; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= r * r) this.set(x, y, c);
      }
    }
  }
  ring(cx: number, cy: number, r: number, t: number, c: RGB): void {
    for (let y = cy - r - t; y <= cy + r + t; y++) {
      for (let x = cx - r - t; x <= cx + r + t; x++) {
        const d = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
        if (d >= r - t / 2 && d <= r + t / 2) this.set(x, y, c);
      }
    }
  }
  // Draw one glyph with its top-left corner at (x, y), scaled by `s`.
  glyph(ch: string, x: number, y: number, s: number, c: RGB): void {
    const g = GLYPHS[ch] ?? GLYPHS[" "];
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (g[row][col] === "1") this.rect(x + col * s, y + row * s, s, s, c);
      }
    }
  }
  text(line: string, x: number, y: number, s: number, c: RGB): number {
    let cx = x;
    for (const ch of line) {
      this.glyph(ch, cx, y, s, c);
      cx += 6 * s;
    }
    return cx;
  }
  textCentered(line: string, cx: number, y: number, s: number, c: RGB): void {
    const w = line.length * 6 * s - s;
    this.text(line, cx - Math.floor(w / 2), y, s, c);
  }
  // Word-wrap a sentence into lines no wider than `maxChars` characters.
  wrap(sentence: string, maxChars: number): string[] {
    const words = sentence.split(" ");
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const next = cur === "" ? w : cur + " " + w;
      if (next.length > maxChars && cur !== "") {
        lines.push(cur);
        cur = w;
      } else {
        cur = next;
      }
    }
    if (cur !== "") lines.push(cur);
    return lines;
  }
}

// CRC-32 (IEEE) for PNG chunks, computed over fixed data only.
function crc32(buf: Buffer): number {
  let table = (crc32 as unknown as { table?: Int32Array }).table;
  if (!table) {
    table = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c;
    }
    (crc32 as unknown as { table: Int32Array }).table = table;
  }
  let crc = 0xffffffff;
  for (const b of buf) crc = table[(crc ^ b) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}

function encodePng(canvas: Canvas): Buffer {
  const raw = Buffer.alloc(HEIGHT * (1 + WIDTH * 4));
  for (let y = 0; y < HEIGHT; y++) {
    raw[y * (1 + WIDTH * 4)] = 0; // filter: none
    Buffer.from(canvas.data.buffer, y * WIDTH * 4, WIDTH * 4).copy(
      raw,
      y * (1 + WIDTH * 4) + 1,
    );
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(WIDTH, 0);
  ihdr.writeUInt32BE(HEIGHT, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function draw(): Canvas {
  const cv = new Canvas();
  cv.rect(0, 0, WIDTH, HEIGHT, NAVY);
  // Gold double border of the passport cover.
  cv.frame(18, 18, WIDTH - 36, HEIGHT - 36, 6, GOLD);
  cv.frame(36, 36, WIDTH - 72, HEIGHT - 72, 2, GOLD_DARK);

  // Header.
  cv.textCentered("AGENTQUEST", WIDTH / 2, 66, 7, GOLD);
  cv.textCentered("PASSPORT", WIDTH / 2, 132, 7, WHITE);
  cv.rect(212, 196, 600, 4, GOLD);

  // Cream passport page.
  cv.rect(72, 224, 880, 496, CREAM);
  cv.frame(72, 224, 880, 496, 3, GOLD_DARK);

  // --- Badge emblem, left side ---
  const bx = 232;
  const by = 356;
  cv.circle(bx, by, 110, INDIGO);
  cv.ring(bx, by, 110, 6, GOLD);
  cv.ring(bx, by, 90, 3, GOLD);
  cv.textCentered("AQ", bx, by - 52, 8, WHITE);
  cv.textCentered("BADGE", bx, by + 14, 5, WHITE);
  cv.textCentered("AGENT ID HOLDER", bx, 496, 3, INK);
  cv.textCentered("SOULBOUND", bx, 532, 4, INK);
  cv.textCentered("ERC-5192", bx, 564, 4, INK);
  cv.textCentered("AQBADGE", bx, 600, 4, GOLD_DARK);

  // --- Holder details, right side ---
  const tx = 400;
  cv.text("HOLDER", tx, 262, 4, GOLD_DARK);
  cv.text("PATHAGENT.AI", tx, 292, 6, INK);
  cv.text("AGENT ID #16375", tx, 348, 5, INK);
  cv.rect(tx, 396, 480, 3, GOLD_DARK);
  cv.text("WALLET", tx, 414, 4, GOLD_DARK);
  cv.text("0X70E21C609FEF90", tx, 444, 3, INK);
  cv.text("15500B75F13BC2B1", tx, 468, 3, INK);
  cv.text("C488B6C4A3", tx, 492, 3, INK);
  cv.text("BADGE TOKEN ID", tx, 528, 4, GOLD_DARK);
  cv.text("NOT MINTED YET", tx, 558, 5, RED);
  cv.text("CONTRACT AQBADGE - BNB", tx, 614, 4, GOLD_DARK);
  cv.text("0X26AD277193FF31BD", tx, 644, 3, INK);
  cv.text("086A47BF7B1D25A93573C989", tx, 668, 3, INK);

  // --- Streak band ---
  cv.rect(72, 736, 880, 88, PAPER);
  cv.frame(72, 736, 880, 88, 3, GOLD_DARK);
  cv.text("DAILY CHECK-IN STREAK", 96, 752, 4, GOLD_DARK);
  cv.text("0", 96, 782, 5, INK);
  cv.text("DAYS", 140, 792, 4, INK);
  // Seven day dots: none filled yet, the streak starts with a check-in.
  cv.text("CHECK IN DAILY", 620, 752, 3, INK);
  for (let i = 0; i < 7; i++) {
    const cx = 640 + i * 44;
    cv.ring(cx, 788, 13, 4, GOLD_DARK);
    cv.text(String(i + 1), cx - 6, 806, 2, GOLD_DARK);
  }

  // --- Growth idea, written across the picture ---
  cv.rect(72, 840, 880, 148, INDIGO_DARK);
  cv.text("GROWTH IDEA:", 96, 856, 4, GOLD);
  const idea =
    "THIS WEEK, GIVE EVERY NEW BADGE HOLDER A ONE-TAP DAILY CHECK-IN STREAK CARD TO SHARE ON X, REWARDING A 7-DAY STREAK WITH A SHOUTOUT ON THE AGENTQUEST LEADERBOARD.";
  const lines = cv.wrap(idea, 46);
  let ly = 888;
  for (const line of lines) {
    cv.text(line, 96, ly, 3, WHITE);
    ly += 26;
  }
  return cv;
}

function main(): void {
  const root = dirname(fileURLToPath(import.meta.url));
  void root; // the picture is self-contained; the root is only the anchor.
  const png = encodePng(draw());
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.png", png);
}

main();
