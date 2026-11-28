
export interface DrumCandidate {
  id: number;
  lotNumber: string;
  productId: number;
  remainingMetres: number;
  receivedDate: Date;
}

export interface DrumSelection {
  drum: DrumCandidate;
  cutMetres: number;
  leftoverMetres: number;
  scrapMetres: number;
  remainingAfterCut: number;
}

export function selectDrum(
  drums: DrumCandidate[],
  productId: number,
  requiredMetres: number
): DrumSelection | null {
  if (
    !Number.isInteger(requiredMetres) ||
    requiredMetres <= 0 ||
    !Number.isInteger(productId) ||
    productId <= 0
  ) {
    throw new Error("INVALID_ALLOCATION_REQUEST");
  }

  const suitableDrums = drums
    .filter(
      (drum) =>
        drum.productId === productId &&
        Number.isInteger(drum.remainingMetres) &&
        drum.remainingMetres >= requiredMetres &&
        drum.remainingMetres >= 0
    )
    .sort((a, b) => {
      if (a.remainingMetres !== b.remainingMetres) {
        return a.remainingMetres - b.remainingMetres;
      }

      const dateDifference =
        new Date(a.receivedDate).getTime() -
        new Date(b.receivedDate).getTime();

      if (dateDifference !== 0) {
        return dateDifference;
      }

      return a.id - b.id;
    });

  const selectedDrum = suitableDrums[0];

  if (!selectedDrum) {
    return null;
  }

  const leftoverMetres =
    selectedDrum.remainingMetres - requiredMetres;

  const scrapMetres = leftoverMetres < 3
    ? leftoverMetres
    : 0;

  const remainingAfterCut =
    scrapMetres > 0 ? 0 : leftoverMetres;

  return {
    drum: selectedDrum,
    cutMetres: requiredMetres,
    leftoverMetres,
    scrapMetres,
    remainingAfterCut,
  };
}
