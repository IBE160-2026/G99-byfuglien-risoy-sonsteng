import { useEffect, useState } from 'react';

/**
 * A status region that is empty as it appears and gets its text afterwards: a
 * region must exist before its text, or a screen reader may not read it.
 */
export function Statusomrade({ tekst, className }: { tekst: string; className: string }) {
  const [montert, setMontert] = useState(false);
  useEffect(() => {
    setMontert(true);
  }, []);
  return (
    <p className={className} role="status">
      {montert ? tekst : ''}
    </p>
  );
}
