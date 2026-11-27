export const PACKAGES = [
  { id: 'elite', name: 'Elite Concierge', price: '$3,500 / day', active: true },
  { id: 'secure', name: 'Executive Security', price: '$5,200 / day', active: true },
  { id: 'mobility', name: 'Executive Mobility', price: '$1,200 / day', active: false },
];

export function getPackageIds() {
  return PACKAGES.map((p) => p.id);
}

export function getPackageById(id: string) {
  return PACKAGES.find((p) => p.id === id) ?? null;
}
