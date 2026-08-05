/**
 * env.config.ts
 * Typed helpers for reading environment variables.
 * Validated at startup — missing required vars throw immediately.
 */

function required(key: string): string {
    const value = process.env[key];
    if (!value) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
    return value;
}

function optional(key: string, fallback: string): string {
    return process.env[key] ?? fallback;
}

export const env = {
    // ── Server ────────────────────────────────────────────────
    port: parseInt(optional('PORT', '3000'), 10),
    nodeEnv: optional('NODE_ENV', 'development'),

    // ── Database ──────────────────────────────────────────────
    databaseUrl: required('DATABASE_URL'),

    // ── Auth / JWT ────────────────────────────────────────────
    jwtSecret: required('JWT_SECRET'),
    jwtAccessExpiresIn: optional('JWT_ACCESS_EXPIRES_IN', '15m'),
    jwtRefreshExpiresIn: optional('JWT_REFRESH_EXPIRES_IN', '7d'),

    // ── CORS ──────────────────────────────────────────────────
    frontendUrl: optional('FRONTEND_URL', 'http://localhost:5173'),

    // ── Email (SMTP) ──────────────────────────────────────────
    // Used when real email provider replaces the stub in NotificationsService
    smtpHost: optional('SMTP_HOST', 'smtp.gmail.com'),
    smtpPort: parseInt(optional('SMTP_PORT', '587'), 10),
    smtpUser: optional('SMTP_USER', ''),
    smtpPass: optional('SMTP_PASS', ''),
    emailFrom: optional('EMAIL_FROM', 'noreply@gcodehub.com'),

    // ── Helpers ───────────────────────────────────────────────
    isProduction: () => process.env.NODE_ENV === 'production',
    isDevelopment: () => process.env.NODE_ENV !== 'production',
};
