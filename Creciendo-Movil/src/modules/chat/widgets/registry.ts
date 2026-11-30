import React from 'react';

export type WidgetPresenter = React.ComponentType<{ name: string; version: string; payload: Record<string, any> }>;

const presentersMap = new Map<string, WidgetPresenter>();

function makeKey(name: string, version: string): string {
  return `${name}:${version}`.toLowerCase();
}

export function registerWidgetPresenter(name: string, version: string, presenter: WidgetPresenter): void {
  presentersMap.set(makeKey(name, version), presenter);
  // Registrar también por nombre y por versión por separado para máxima compatibilidad
  if (name) presentersMap.set(name.toLowerCase(), presenter);
  if (version) presentersMap.set(version.toLowerCase(), presenter);
}

export function getWidgetPresenter(name: string, version: string): WidgetPresenter | undefined {
  const exact = presentersMap.get(makeKey(name, version));
  if (exact) return exact;

  if (version) {
    const byVersion = presentersMap.get(version.toLowerCase());
    if (byVersion) return byVersion;
  }

  if (name) {
    const byName = presentersMap.get(name.toLowerCase());
    if (byName) return byName;
  }

  return undefined;
}

export function clearRegistry(): void {
  presentersMap.clear();
}
