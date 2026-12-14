import type { ComponentProps } from 'react';
import type { Aktivitet } from '../../../shared/api';
import { bererAr, bererManed, formaterPeriode, manedFor, type Maned } from '../../../shared/dato';
import { FORKASTET_ETTER_UKJENT_MELDING, PLAN_IKKE_HENTET_TILLEGG, FORKASTET_MELDING } from '../analyse/ForkastGjennomgang';
import { manedOgAr } from '../felles/manednavn';
import { Meldingsstripe } from '../felles/Meldingsstripe';
import type { Slettemelding } from './Slettebekreftelse';
import './LagretMelding.css';

/** The period shown: a calendar year, or one month of it in the month view. */
export interface VistPeriode {
  ar: number;
  maned?: number;
}

interface LagretMeldingProps {
  /** The activity just saved, or null when there is no such message. */
  aktivitet: Aktivitet | null;
  /** What happened to a deleted activity; the owner gives at most one of the two messages. */
  slettemelding?: Slettemelding | null;
  /** The number of the discarded review the message is about (Story 3.8), or null. */
  forkastet?: number | null;
  /** An earlier attempt to save the discarded review has an unknown outcome. */
  forkastetEtterUkjent?: boolean;
  planIkkeHentet?: boolean;
  vist: VistPeriode;
  /** Opens the month view. */
  onApneManed: (maned: Maned) => void;
  onLukk: ComponentProps<typeof Meldingsstripe>['onLukk'];
}

/**
 * The message strip after a new or a deleted activity, one live region for both.
 * Render it permanently. The message about a new activity is worked out from the
 * shown period, so the added sentence and the link follow the view and disappear
 * when a period with the activity is shown.
 */
export function LagretMelding({ aktivitet, slettemelding, forkastet, forkastetEtterUkjent, planIkkeHentet, vist, onApneManed, onLukk }: LagretMeldingProps) {
  return (
    <Meldingsstripe onLukk={onLukk}>
      {/* Keyed, so a new save is new content to the live region also when the text is the same. */}
      {forkastet != null ? (
        <span key={`forkastet-${forkastet}`}>{forkastetEtterUkjent ? FORKASTET_ETTER_UKJENT_MELDING : FORKASTET_MELDING}{planIkkeHentet ? ` ${PLAN_IKKE_HENTET_TILLEGG}` : ''}</span>
      ) : slettemelding ? (
        <span key={`slettet-${slettemelding.id}`}>{slettemelding.tekst}</span>
      ) : (
        aktivitet && <Innhold key={aktivitet.id} aktivitet={aktivitet} vist={vist} onApneManed={onApneManed} />
      )}
    </Meldingsstripe>
  );
}

type InnholdProps = { aktivitet: Aktivitet } & Pick<LagretMeldingProps, 'vist' | 'onApneManed'>;

function Innhold({ aktivitet, vist, onApneManed }: InnholdProps) {
  const { tittel, startdato, sluttdato } = aktivitet;
  const { ar, maned } = vist;
  const vises = maned === undefined ? bererAr(startdato, sluttdato, ar) : bererManed(startdato, sluttdato, ar, maned);
  const periode = maned === undefined ? String(ar) : manedOgAr({ ar, maned });
  const startmaned = manedFor(startdato);
  return (
    <>
      <span>
        {`Aktiviteten «${tittel}» er lagret (${formaterPeriode(startdato, sluttdato)}).`}
        {!vises && ` Den vises ikke i ${periode}.` /* [FORELØPIG] */}
      </span>
      {!vises && (
        <>
          {' '}
          <button type="button" className="text-link lagret-melding__lenke" onClick={() => onApneManed(startmaned)}>
            {`Gå til ${manedOgAr(startmaned)} →` /* [FORELØPIG] */}
          </button>
        </>
      )}
    </>
  );
}
