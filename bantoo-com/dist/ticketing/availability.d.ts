import { EntityManager } from 'typeorm';
export declare const RESERVE_MINUTES = 20;
export declare function heldCount(m: EntityManager, eventId: string): Promise<number>;
