import { config } from "./config.service.js";
import { practiceEvents } from "./metrics.service.js";
import { publishPracticeEvent } from "./rabbitmq.service.js";
import { trackPracticeEvent } from "./redis.service.js";
import { createPracticeEvent } from "../repository/practiceEvent.repository.js";

export async function createPracticeWorkflow(message) {
  const payload = {
    message: message || "hello from podman compose",
    source: "express-prisma-redis-rabbitmq",
  };

  const event = await createPracticeEvent({
    kind: "practice.created",
    payload,
  });

  const redisCount = await trackPracticeEvent(event.id);
  publishPracticeEvent({ id: event.id, ...payload });
  practiceEvents.inc();

  return {
    event,
    redisCount,
    publishedTo: config.rabbitmqQueue,
  };
}
