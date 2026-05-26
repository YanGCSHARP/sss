/** In-memory JWT storage (no localStorage — iframe-safe). */

let memoryToken: string | null = null;

export function getToken(): string | null {
  return memoryToken;
}

export function setToken(token: string | null): void {
  memoryToken = token;
}

export function removeToken(): void {
  memoryToken = null;
}
