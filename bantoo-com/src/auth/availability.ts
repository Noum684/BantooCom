import { EntityManager } from 'typeorm';

/** Durée pendant laquelle les places d'un achat en ligne sont bloquées. */
export const RESERVE_MINUTES = 20;

/** Places occupées : tickets valides / utilisés + réservations en cours (non expirées). */
export async function heldCount(m: EntityManager, eventId: string): Promise<number> {
  const [r] = await m.query(
    `SELECT COUNT(*)::int AS n FROM tickets
      WHERE "eventId" = $1
        AND (status IN ('valid','used') OR (status = 'reserved' AND "reservedUntil" > now()))`,
    [eventId],
  );
  return r.n;
}
