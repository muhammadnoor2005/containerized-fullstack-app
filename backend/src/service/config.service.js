export const config = {
  port: Number(process.env.PORT || 7000),
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",
  redisUrl: process.env.REDIS_URL,
  rabbitmqUrl: process.env.RABBITMQ_URL,
  rabbitmqQueue: process.env.RABBITMQ_QUEUE || "practice.events",
};
