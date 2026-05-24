import { createApp } from "./routes/index.js";
import { config } from "./service/config.service.js";
import { log } from "./service/logger.service.js";
import { connectRabbit, closeRabbit } from "./service/rabbitmq.service.js";
import { connectRedis, closeRedis } from "./service/redis.service.js";
import { disconnectPrisma } from "./models/prismaClient.js";

const app = createApp();

async function shutdown(signal) {
  log.info({ signal }, "shutting down");
  await Promise.allSettled([disconnectPrisma(), closeRedis(), closeRabbit()]);
  process.exit(0);
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

await connectRedis();
await connectRabbit();

app.listen(config.port, "0.0.0.0", () => {
  log.info({ port: config.port }, "backend listening");
});
