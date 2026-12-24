import { useSyncExternalStore } from 'react';

const MINUTE = 60_000;

const subscribeToMinutes = (notify: () => void) => {
  let timer = 0;
  const schedule = () => {
    timer = window.setTimeout(() => {
      notify();
      schedule();
    }, MINUTE - (Date.now() % MINUTE));
  };
  schedule();
  return () => window.clearTimeout(timer);
};

const currentMinute = () => Math.floor(Date.now() / MINUTE);

const formatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZoneName: 'shortOffset',
});

/**
 * "SÃO PAULO, BR · 21:47 GMT-3": what time it is where the message arrives. The
 * HTML written at build time carries only the place, as the hour belongs to the visit.
 */
export default function LocalTime({ place }: { place: string }) {
  const minute = useSyncExternalStore(subscribeToMinutes, currentMinute, () => null);
  return <p className="eyebrow">{place}{minute === null ? '' : ` · ${formatter.format(minute * MINUTE)}`}</p>;
}
