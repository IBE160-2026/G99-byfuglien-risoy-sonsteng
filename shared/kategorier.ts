/**
 * The fixed category list (AD-6, EXPERIENCE.md › Kategoriliste, group decision
 * 2026-11-11). The order is the display order. Codes are stored as these
 * characters in UTF-8; categories cannot be created or changed in the app.
 */
export const KATEGORIER = [
  { kode: 'Ø', navn: 'Øvelser og oppdrag' },
  { kode: 'U', navn: 'Utdanning og trening' },
  { kode: 'S', navn: 'Seremonier og oppstillinger' },
  { kode: 'M', navn: 'Møter og planlegging' },
  { kode: 'P', navn: 'Personell og velferd' },
  { kode: 'L', navn: 'Materiell og logistikk' },
  { kode: 'E', navn: 'Inspeksjon og evaluering' },
  { kode: 'F', navn: 'Frister' },
  { kode: 'A', navn: 'Annet' },
] as const;

export type Kategori = (typeof KATEGORIER)[number];
export type Kategorikode = Kategori['kode'];

export const KATEGORIKODER: readonly Kategorikode[] = KATEGORIER.map((k) => k.kode);

export function erKategorikode(verdi: string): verdi is Kategorikode {
  return (KATEGORIKODER as readonly string[]).includes(verdi);
}
