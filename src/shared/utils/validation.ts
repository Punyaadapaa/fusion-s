export function validateSessionName(name: string): string {
  // The import schema caps names at 100, so saving longer names breaks export→import.
  const trimmed = name.trim().slice(0, 100);
  return trimmed || "Unnamed Session";
}

export function isValidDomain(domain: string): boolean {
  return domain.length > 0 && !domain.includes(" ");
}
