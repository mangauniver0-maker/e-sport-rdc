import http from "http";
import app from "./app";
import { logger } from "./lib/logger";

const DEFAULT_PORT = 3000;
const rawPort = process.env.PORT;
const host = process.env.HOST ?? "0.0.0.0";

const port = Number(rawPort ?? DEFAULT_PORT);

if (Number.isNaN(port) || port <= 0) {
  logger.error({ rawPort }, `Invalid PORT value: "${rawPort}"`);
  process.exit(1);
}

// Start the server and get the http.Server instance
const server: http.Server = app.listen(port, host, () => {
  logger.info({ port, host }, "Server listening");
});

// Properly handle listen/start errors (EADDRINUSE, EACCES, ...)
server.on("error", (err: NodeJS.ErrnoException) => {
  logger.error({ err }, "Error listening on port");
  process.exit(1);
});

// Log unhandled rejections / uncaught exceptions to make debugging easier
process.on("unhandledRejection", (reason) => {
  logger.error({ reason }, "Unhandled Rejection");
});

process.on("uncaughtException", (err) => {
  logger.error({ err }, "Uncaught Exception");
  // optional: short delay to allow logs to flush
  setTimeout(() => process.exit(1), 100);
});
