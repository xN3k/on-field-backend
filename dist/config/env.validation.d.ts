declare enum NodeEnv {
    Development = "development",
    Production = "production",
    Test = "test"
}
declare class EnvironmentVariables {
    NODE_ENV: NodeEnv;
    PORT: number;
    DATABASE_URL: string;
    REDIS_HOST: string;
    REDIS_PORT: number;
    JWT_ACCESS_SECRET: string;
    JWT_ACCESS_TTL: string;
    JWT_REFRESH_SECRET: string;
    JWT_REFRESH_TTL: string;
    CORS_ORIGIN?: string;
}
export declare function validateEnv(config: Record<string, unknown>): EnvironmentVariables;
export {};
