import 'server-only';
import { existsSync } from 'node:fs';
import path from 'node:path';

/** Written by scripts/setup.ts when the site is deployed without a database. */
export const PREVIEW_DB = path.join(/* turbopackIgnore: true */ process.cwd(), '.preview', 'db.tar');

/**
 * Preview mode: no DATABASE_URL, so every server starts from a read-only style copy of the catalogue and
 * forgets anything written to it. Pages can be looked at, but nothing a visitor sends may be accepted.
 */
export const isPreview = !process.env.DATABASE_URL && existsSync(PREVIEW_DB);
export const PREVIEW_ERROR = 'This is a preview of the site, so bookings and messages are not saved yet. Please call or WhatsApp us.';
