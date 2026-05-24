import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Docker Practice Stack",
  description: "A Docker Compose practice project with Express, Next.js, Postgres, Redis, RabbitMQ, Prometheus, and Grafana.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
