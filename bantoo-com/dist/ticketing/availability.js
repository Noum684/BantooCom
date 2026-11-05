"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RESERVE_MINUTES = void 0;
exports.heldCount = heldCount;
exports.RESERVE_MINUTES = 20;
async function heldCount(m, eventId) {
    const [r] = await m.query(`SELECT COUNT(*)::int AS n FROM tickets
      WHERE "eventId" = $1
        AND (status IN ('valid','used') OR (status = 'reserved' AND "reservedUntil" > now()))`, [eventId]);
    return r.n;
}
//# sourceMappingURL=availability.js.map