function stageToken(stageOrder: number) {
  return String(Math.min(9, Math.max(1, stageOrder))).padStart(2, '0');
}

/** Teacher's stamps: red ink once earned, a dashed outline while still in progress. */
export function badgeArtworkPath(stageOrder: number, earned: boolean) {
  return earned
    ? `/brand/badges/completed-${stageToken(stageOrder)}.png`
    : `/brand/badges/progress-${stageToken(stageOrder)}.png`;
}

export const badgeDownloadPath = (stageOrder: number) => badgeArtworkPath(stageOrder, true);
