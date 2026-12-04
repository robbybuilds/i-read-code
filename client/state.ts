import { DEFAULT_SETTINGS, type IReadCodeSettings } from "../shared/settings";

let current: IReadCodeSettings = { ...DEFAULT_SETTINGS };

export function getModuleSettings(): IReadCodeSettings {
  return current;
}

export function setModuleSettings(next: IReadCodeSettings): void {
  current = next;
}

export function resetModuleSettings(): void {
  current = { ...DEFAULT_SETTINGS };
}
