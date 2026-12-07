import { converters } from "@tolar/web3-plugin-tolar";

// last 4 bytes of a Tolar address are a checksum of the middle 20 bytes
export function isValidTolAddress(address: string): boolean {
  const addr = address.trim().toLowerCase();
  if (!/^0x54[0-9a-f]{48}$/.test(addr)) return false;
  return converters.toTolHexAddress("0x" + addr.slice(4, 44), false) === addr;
}

// explorer shows addresses without 0x, so add it when pasted like that
export function normalizeTolAddress(text: string): string {
  const trimmed = text.trim();
  return /^54[0-9a-fA-F]{48}$/.test(trimmed) ? "0x" + trimmed : text;
}

export function logError(e: unknown): string {
  if(e === null) {
    return "";
  }

  let message: string;

  if (typeof e === "string") {
    message = e;
  } else if (typeof e === "object" && e.hasOwnProperty("message") && typeof e.message === "string") {
    message = e.message;
  } else {
    message = `Unknown error happened: ${JSON.stringify(e)}`;
  }

  console.error(message);
  return message;
}
