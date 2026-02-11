import dotenv from "dotenv";

dotenv.config();

export const config = {
  server: {
    nodeEnv: process.env.NODE_ENV || "development",
    port: Number.parseInt(process.env.PORT, 10) || 5000,
    apiVersion: process.env.API_VERSION || "v1",
  },

  database: {
    host: process.env.DB_HOST || "localhost",
    port: Number.parseInt(process.env.DB_PORT, 10) || 5432,
    name: process.env.DB_NAME || "sethas_btp",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD,
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || "24h",
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  },

  cors: {
    allowedOrigins: process.env.ALLOWED_ORIGINS
      ? process.env.ALLOWED_ORIGINS.split(",")
      : ["http://localhost:3000"],
  },

  // ✅ AJOUT ICI
  rateLimit: {
    windowMs: Number.parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
    maxRequests: Number.parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  },
};

// 🔒 Validation des variables critiques
const requiredEnvVars = ["JWT_SECRET", "JWT_REFRESH_SECRET", "DB_PASSWORD"];

const missingEnvVars = requiredEnvVars.filter(
  (name) => !process.env[name]
);

if (missingEnvVars.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missingEnvVars.join(", ")}`
  );
}

export default config;


