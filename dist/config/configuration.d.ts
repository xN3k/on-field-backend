export interface AppConfig {
    nodeEnv: string;
    port: number;
    corsOrigin: string;
    database: {
        url: string;
    };
    redis: {
        host: string;
        port: number;
    };
    jwt: {
        accessSecret: string;
        accessTtl: string;
        refreshSecret: string;
        refreshTtl: string;
    };
}
declare const _default: () => AppConfig;
export default _default;
