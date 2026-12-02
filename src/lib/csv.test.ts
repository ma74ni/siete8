import { describe, expect, it } from "vitest";

import { decodeCsv, parseCsv, toCsv } from "@/lib/csv";

describe("CSV", () => {
  it("reads semicolons, quotes, CRLF and the BOM", () => {
    const text = '﻿nombre;notas\r\n"Heladería; Sur";"dice ""hola"""\r\n;\r\n';
    expect(parseCsv(text)).toEqual([
      ["nombre", "notas"],
      ["Heladería; Sur", 'dice "hola"'],
    ]);
  });

  it("reads commas when the file uses them", () => {
    expect(parseCsv("a,b\n1,2")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("writes what it reads", () => {
    const rows = [
      ["nombre", "notas"],
      ["Heladería; Sur", 'dice "hola"\nadiós'],
    ];
    expect(parseCsv(toCsv(rows))).toEqual(rows);
  });
});

describe("decodeCsv", () => {
  it("reads a CSV UTF-8 file, with or without BOM", () => {
    const utf8 = new TextEncoder().encode("nombre\nHeladería Ñandú");
    expect(decodeCsv(utf8)).toBe("nombre\nHeladería Ñandú");
    expect(
      parseCsv(decodeCsv(new Uint8Array([0xef, 0xbb, 0xbf, ...utf8]))),
    ).toEqual([["nombre"], ["Heladería Ñandú"]]);
  });

  it("reads the plain CSV of Excel in Spanish (Windows-1252)", () => {
    // "Heladería Ñandú;año" as Excel saves it: í = ED, Ñ = D1, ú = FA, ñ = F1.
    const bytes = new Uint8Array([
      0x48, 0x65, 0x6c, 0x61, 0x64, 0x65, 0x72, 0xed, 0x61, 0x20, 0xd1, 0x61,
      0x6e, 0x64, 0xfa, 0x3b, 0x61, 0xf1, 0x6f,
    ]);
    expect(decodeCsv(bytes)).toBe("Heladería Ñandú;año");
  });

  it("reads an empty file", () => {
    expect(decodeCsv(new Uint8Array())).toBe("");
  });
});
