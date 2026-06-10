"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = () => ({
    nodeEnv: process.env.NODE_ENV ?? 'development',
    port: parseInt(process.env.PORT ?? '3000', 10),
    corsOrigin: process.env.CORS_ORIGIN ?? '*',
    database: {
        url: process.env.DATABASE_URL,
    },
    redis: {
        host: process.env.REDIS_HOST ?? 'localhost',
        port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
    },
    jwt: {
        accessSecret: process.env.JWT_ACCESS_SECRET,
        accessTtl: process.env.JWT_ACCESS_TTL ?? '900s',
        refreshSecret: process.env.JWT_REFRESH_SECRET,
        refreshTtl: process.env.JWT_REFRESH_TTL ?? '7d',
    },
});
//# sourceMappingURL=configuration.js.map