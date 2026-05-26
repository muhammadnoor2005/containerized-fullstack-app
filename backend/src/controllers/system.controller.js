import { register } from "../service/metrics.service.js";
import { getServiceChecks, isHealthy } from "../service/health.service.js";
import { getRedisEventCount } from "../service/redis.service.js";
import { countPracticeEvents } from "../repository/practiceEvent.repository.js";
import { config } from "../service/config.service.js";

export function rootController(_req, res) {
  res.json({
    name: "podman-practice-backend",
    endpoints: ["/health", "/status", "/practice", "/metrics"],
  });
}

export async function healthController(_req, res) {
  const checks = await getServiceChecks();
  res.status(isHealthy(checks) ? 200 : 503).json({
    healthy: isHealthy(checks),
    checks,
  });
}

export async function statusController(_req, res) {
  const checks = await getServiceChecks();
  const [eventCount, redisCount] = await Promise.all([
    countPracticeEvents(),
    getRedisEventCount(),
  ]);

  res.json({
    checks,
    totals: {
      postgresEvents: eventCount,
      redisEvents: Number(redisCount || 0),
    },
    queue: config.rabbitmqQueue,
  });
}

export async function metricsController(_req, res) {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
}
