export function nextSessionIndex(activeIndex: number, length: number, direction: "next" | "prev"): number {
  if (length === 0) {
    return -1;
  }

  if (activeIndex === -1) {
    return direction === "next" ? 0 : length - 1;
  }

  return direction === "next" ? (activeIndex + 1) % length : (activeIndex - 1 + length) % length;
}
