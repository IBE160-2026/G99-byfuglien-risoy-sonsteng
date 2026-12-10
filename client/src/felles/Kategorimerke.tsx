/**
 * Category badge (UX-DR11): a pill with the letter code, and the number where the
 * surface counts. The same for every category; the code tells them apart, never
 * a colour. The surface around it gives the full name.
 */
import type { Kategorikode } from '../../../shared/kategorier';
import './Kategorimerke.css';

export interface KategorimerkeEgenskaper {
  kode: Kategorikode;
  antall?: number;
}

export function Kategorimerke({ kode, antall }: KategorimerkeEgenskaper) {
  // One text node, so the code and the number are read and copied together.
  return <span className="kategorimerke">{antall === undefined ? kode : `${kode} ${antall}`}</span>;
}
