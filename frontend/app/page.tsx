"use client";

import { useEffect, useMemo, useState } from "react";

type StackStatus = {
  checks?: Record<string, string>;
  totals?: {
    postgresEvents: number;
    redisEvents: number;
  };
  queue?: string;
};

const services = ["postgres", "redis", "rabbitmq"] as const;

export default function Home() {
  const [status, setStatus] = useState<StackStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");

  async function loadStatus() {
    const response = await fetch("/api/stack/status", { cache: "no-store" });
    if (!response.ok) {
      throw new Error("Backend status request failed");
    }
    setStatus(await response.json());
  }

  async function createEvent() {
    setPosting(true);
    setError("");
    try {
      const response = await fetch("/api/stack/practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "frontend created a practice event" }),
      });
      if (!response.ok) {
        throw new Error("Could not create practice event");
      }
      await loadStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setPosting(false);
    }
  }

  useEffect(() => {
    let active = true;

    fetch("/api/stack/status", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Backend status request failed");
        }
        return response.json();
      })
      .then((data: StackStatus) => {
        if (active) {
          setStatus(data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Could not reach backend");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const allHealthy = useMemo(
    () => services.every((service) => status?.checks?.[service] === "ok"),
    [status],
  );

  return (
    <main className="min-h-screen px-5 py-6 sm:px-8 lg:px-12">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <section className="flex flex-col justify-between gap-5 border-b border-zinc-200 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-teal-700">
              Docker Compose Lab
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-normal text-zinc-950 sm:text-4xl">
              Full-stack service practice
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
              Next.js talks to Express, Express uses Postgres through Prisma, Redis for counters,
              RabbitMQ for events, and Prometheus scrapes the stack for Grafana.
            </p>
          </div>
          <button
            onClick={createEvent}
            disabled={posting}
            className="h-11 rounded-md bg-zinc-950 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
          >
            {posting ? "Creating..." : "Create practice event"}
          </button>
        </section>

        {error ? (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        <section className="grid gap-4 md:grid-cols-3">
          {services.map((service) => {
            const ok = status?.checks?.[service] === "ok";
            return (
              <article key={service} className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold capitalize text-zinc-800">{service}</h2>
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${ok ? "bg-emerald-500" : "bg-amber-500"}`}
                  />
                </div>
                <p className="mt-3 text-2xl font-semibold text-zinc-950">
                  {loading ? "Checking" : ok ? "Healthy" : "Needs attention"}
                </p>
              </article>
            );
          })}
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-zinc-500">Postgres events</p>
            <p className="mt-2 text-3xl font-semibold text-zinc-950">
              {status?.totals?.postgresEvents ?? 0}
            </p>
          </div>
          <div className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-zinc-500">Redis counter</p>
            <p className="mt-2 text-3xl font-semibold text-zinc-950">
              {status?.totals?.redisEvents ?? 0}
            </p>
          </div>
          <div className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-zinc-500">RabbitMQ queue</p>
            <p className="mt-2 break-words font-mono text-sm text-zinc-950">
              {status?.queue ?? "practice.events"}
            </p>
          </div>
        </section>

        <section className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div>
              <h2 className="text-base font-semibold text-zinc-950">
                Stack readiness: {allHealthy ? "ready" : "warming up"}
              </h2>
              <p className="mt-1 text-sm text-zinc-600">
                Grafana runs on port 3001, Prometheus on port 9090, and RabbitMQ management on port 15672.
              </p>
            </div>
            <button
              onClick={() => {
                setError("");
                loadStatus().catch((err) => setError(err.message));
              }}
              className="h-10 rounded-md border border-zinc-300 px-3 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100"
            >
              Refresh
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
