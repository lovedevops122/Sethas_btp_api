import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser"; // ✅ AJOUT
import { swaggerMiddleware } from "./config/swagger.js";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import { config } from "./config/env.js";
import routes from "./routes/index.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

const app = express();

// Security
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// CORS (🔥 COOKIES)
app.use(
  cors({
    origin: ["http://localhost:3000"],
    credentials: true,
  })
);


// 🍪 COOKIE PARSER (OBLIGATOIRE)
app.use(cookieParser());

// Logger
if (config.server.nodeEnv === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

// Compression
app.use(compression());

// Body parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Rate limit
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

// Appliquer le rate limit uniquement à l’API
app.use(`/api/${config.server.apiVersion}`, limiter);

// Swagger
app.use("/api-docs", ...swaggerMiddleware);

// API routes (⚠️ UNE SEULE FOIS)
app.use(`/api/${config.server.apiVersion}`, routes);

// 404 handler
app.use(notFound);

// Error handler
app.use(errorHandler);

export default app;

