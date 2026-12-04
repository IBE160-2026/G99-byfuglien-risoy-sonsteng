/**
 * The key to the category codes (UX-DR14): all nine, in the order of the category
 * list, whatever the plan holds. It has nothing to focus.
 */
import { useId } from 'react';
import { KATEGORIER } from '../../../shared/kategorier';
import { Kategorimerke } from '../felles/Kategorimerke';
import './Tegnforklaring.css';

export function Tegnforklaring() {
  const overskrift = useId();
  return (
    <aside className="tegnforklaring" aria-labelledby={overskrift}>
      {/* [FORELØPIG] */}
      <h2 className="tegnforklaring__overskrift" id={overskrift}>
        Tegnforklaring
      </h2>
      <ul className="tegnforklaring__liste">
        {KATEGORIER.map(({ kode, navn }) => (
          <li className="tegnforklaring__rad" key={kode}>
            <Kategorimerke kode={kode} /> <span className="tegnforklaring__navn">{navn}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
