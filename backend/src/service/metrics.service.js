import client from "prom-client";

export const register = new client.Registry();

client.collectDefaultMetrics({ register });

export const httpDuration = new client.Histogram({
  name: "backend_http_request_duration_seconds",
  help: "HTTP request duration in seconds",
  labelNames: ["method", "route", "status"],
  buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2],
});

export const practiceEvents = new client.Counter({
  name: "backend_practice_events_total",
  help: "Practice events created through the backend",
});

register.registerMetric(httpDuration);
register.registerMetric(practiceEvents);
