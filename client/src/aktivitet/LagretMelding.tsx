import type { Aktivitet } from '../../../shared/api';
import { bererAr, formaterPeriode } from '../../../shared/dato';
import { Meldingsstripe } from '../felles/Meldingsstripe';
import './LagretMelding.css';

interface LagretMeldingProps {
  /** The activity just saved, or null when there is no message. */
  aktivitet: Aktivitet | null;
  /** The calendar year shown. */
  valgtAr: number;
  onByttAr: (ar: number) => void;
  onLukk: () => void;
}

/**
 * The message strip after a new activity. Render it permanently. It is worked
 * out from the shown year, so the link disappears when the year is shown.
 */
export function LagretMelding({ aktivitet, valgtAr, onByttAr, onLukk }: LagretMeldingProps) {
  return (
    <Meldingsstripe onLukk={onLukk}>
      {/* Keyed, so a new save is new content to the live region also when the text is the same. */}
      {aktivitet && <Innhold key={aktivitet.id} aktivitet={aktivitet} valgtAr={valgtAr} onByttAr={onByttAr} />}
    </Meldingsstripe>
  );
}

function Innhold({ aktivitet, valgtAr, onByttAr }: { aktivitet: Aktivitet } & Pick<LagretMeldingProps, 'valgtAr' | 'onByttAr'>) {
  const { tittel, startdato, sluttdato } = aktivitet;
  const vises = bererAr(startdato, sluttdato, valgtAr);
  const startar = Number(startdato.slice(0, 4));
  return (
    <>
      <span>
        {`Aktiviteten «${tittel}» er lagret (${formaterPeriode(startdato, sluttdato)}).`}
        {!vises && ` Den vises ikke i ${valgtAr}.` /* [FORELØPIG] */}
      </span>
      {!vises && (
        <>
          {' '}
          <button type="button" className="text-link lagret-melding__lenke" onClick={() => onByttAr(startar)}>
            {`Gå til ${startar}` /* [FORELØPIG] */}
          </button>
        </>
      )}
    </>
  );
}
