import { checkPostgres } from "../repository/practiceEvent.repository.js";
import { checkRabbit } from "./rabbitmq.service.js";
import { checkRedis } from "./redis.service.js";

export async function getServiceChecks() {
  const checks = await Promise.allSettled([
    checkPostgres(),
    checkRedis(),
    checkRabbit(),
  ]);

  return {
    postgres: checks[0].status === "fulfilled" ? "ok" : "error",
    redis: checks[1].status === "fulfilled" ? "ok" : "error",
    rabbitmq: checks[2].status === "fulfilled" ? "ok" : "error",
  };
}

export function isHealthy(checks) {
  return Object.values(checks).every((value) => value === "ok");
}
