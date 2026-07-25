/**
 * database.config.ts
 * PostgreSQL / Prisma connection configuration.
 *
 * The actual connection is managed by Prisma (DATABASE_URL in .env).
 * This file documents the expected format and exports a helper used
 * by DatabaseService for logging and health-check purposes.
 */

export const databaseConfig = {
    /**
     * Full PostgreSQL connection string.
     * Format: postgresql://<user>:<password>@<host>:<port>/<db>?schema=public
     *
     * Dev:     postgresql://postgres:postgres@localhost:5432/gcode_hub?schema=public
     * Staging: postgresql://<user>:<pass>@<staging-host>:5432/gcode_hub_staging?schema=public
     */
    url: process.env.DATABASE_URL ?? '',

    /**
     * Derived host for logging (never exposes credentials).
     */
    get host(): string {
        try {
            return new URL(this.url).hostname;
        } catch {
            return 'unknown';
        }
    },

    /**
     * Derived database name for logging.
     */
    get dbName(): string {
        try {
            return new URL(this.url).pathname.replace('/', '');
        } catch {
            return 'unknown';
        }
    },
};
