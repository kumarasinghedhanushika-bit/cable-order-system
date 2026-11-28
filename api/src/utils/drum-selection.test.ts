
import { describe, it, expect } from "vitest";
import { selectDrum, type DrumCandidate } from "./drum-selection.js";

const drums: DrumCandidate[] = [
  {
    id: 1,
    lotNumber: "L-1001",
    productId: 1,
    remainingMetres: 500,
    receivedDate: new Date("2026-09-01"),
  },
  {
    id: 2,
    lotNumber: "L-1002",
    productId: 1,
    remainingMetres: 120,
    receivedDate: new Date("2026-08-10"),
  },
  {
    id: 3,
    lotNumber: "L-1003",
    productId: 1,
    remainingMetres: 37,
    receivedDate: new Date("2026-07-15"),
  },
];

describe("selectDrum", () => {
  it("selects the drum with the least remaining cable that fits", () => {
    const result = selectDrum(drums, 1, 30);

    expect(result?.drum.lotNumber).toBe("L-1003");
  });

  it("selects an exact-fit drum", () => {
    const result = selectDrum(drums, 1, 37);

    expect(result?.drum.lotNumber).toBe("L-1003");
    expect(result?.leftoverMetres).toBe(0);
    expect(result?.remainingAfterCut).toBe(0);
  });

  it("returns null when no drum has enough cable", () => {
    const result = selectDrum(drums, 1, 600);

    expect(result).toBeNull();
  });

  it("does not select a drum belonging to another product", () => {
    const result = selectDrum(drums, 2, 30);

    expect(result).toBeNull();
  });

  it("selects the older drum when remaining lengths are equal", () => {
    const equalDrums: DrumCandidate[] = [
      {
        id: 4,
        lotNumber: "NEW-DRUM",
        productId: 1,
        remainingMetres: 100,
        receivedDate: new Date("2026-09-10"),
      },
      {
        id: 5,
        lotNumber: "OLD-DRUM",
        productId: 1,
        remainingMetres: 100,
        receivedDate: new Date("2026-08-10"),
      },
    ];

    const result = selectDrum(equalDrums, 1, 50);

    expect(result?.drum.lotNumber).toBe("OLD-DRUM");
  });

  it("uses the lower ID when length and received date are equal", () => {
    const equalDrums: DrumCandidate[] = [
      {
        id: 8,
        lotNumber: "DRUM-8",
        productId: 1,
        remainingMetres: 100,
        receivedDate: new Date("2026-08-10"),
      },
      {
        id: 3,
        lotNumber: "DRUM-3",
        productId: 1,
        remainingMetres: 100,
        receivedDate: new Date("2026-08-10"),
      },
    ];

    const result = selectDrum(equalDrums, 1, 50);

    expect(result?.drum.id).toBe(3);
  });

  it("records leftover cable as scrap when less than 3 metres remain", () => {
    const result = selectDrum(drums, 1, 35);

    expect(result?.leftoverMetres).toBe(2);
    expect(result?.scrapMetres).toBe(2);
    expect(result?.remainingAfterCut).toBe(0);
  });

  it("keeps leftover cable when 3 metres remain", () => {
    const result = selectDrum(drums, 1, 34);

    expect(result?.leftoverMetres).toBe(3);
    expect(result?.scrapMetres).toBe(0);
    expect(result?.remainingAfterCut).toBe(3);
  });

  it("rejects invalid required lengths", () => {
    expect(() => selectDrum(drums, 1, 0)).toThrow(
      "INVALID_ALLOCATION_REQUEST"
    );
  });

  it("rejects decimal required lengths", () => {
    expect(() => selectDrum(drums, 1, 10.5)).toThrow(
      "INVALID_ALLOCATION_REQUEST"
    );
  });
});
