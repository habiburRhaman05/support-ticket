import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import { pino } from "pino";
import { env } from "./utils/envConfig";
import rateLimiter from "./middlewares/rateLimiter";
import requestLogger from "./middlewares/requestLogger";
import errorHandler from "./middlewares/errorHandler";
import { authRouter } from "./modules/auth/auth.routes";
import { portalRouter } from "./modules/portal/portal.routes";
import { subAccountsRouter } from "./modules/sub-accounts/sub-accounts.routes";
import { usersRouter } from "./modules/users/users.routes";
import { ticketsRouter } from "./modules/tickets/tickets.routes";
import { notificationsRouter } from "./modules/notifications/notifications.routes";
import { analyticsRouter } from "./modules/analytics/analytics.routes";
import { auditLogsRouter } from "./modules/audit-logs/audit-logs.routes";

const logger = pino({ name: "server start" });
const app: Express = express();

app.set("trust proxy", true);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(helmet());
app.use(rateLimiter);
app.use(requestLogger);

// Health check
app.get("/", (_, res) => {
  res.json({ success: true, message: "Agency Dashboard API", version: "1.0.0" });
});

// API routes
app.use("/api/auth", authRouter);
app.use("/api/portal", portalRouter);
app.use("/api/sub-accounts", subAccountsRouter);
app.use("/api/users", usersRouter);
app.use("/api/tickets", ticketsRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/audit-logs", auditLogsRouter);

// Error handlers
const [notFoundHandler, errorLogger] = errorHandler();
app.use(notFoundHandler);
app.use(errorLogger);

export { app, logger };
