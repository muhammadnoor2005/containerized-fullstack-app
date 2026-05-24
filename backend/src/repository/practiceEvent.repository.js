import { prisma } from "../models/prismaClient.js";

export function countPracticeEvents() {
  return prisma.practiceEvent.count();
}

export function createPracticeEvent({ kind, payload }) {
  return prisma.practiceEvent.create({
    data: { kind, payload },
  });
}

export function checkPostgres() {
  return prisma.$queryRaw`SELECT 1`;
}
