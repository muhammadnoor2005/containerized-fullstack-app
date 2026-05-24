import amqp from "amqplib";
import { config } from "./config.service.js";

let connection;
let channel;

export async function connectRabbit() {
  connection = await amqp.connect(config.rabbitmqUrl);
  channel = await connection.createChannel();
  await channel.assertQueue(config.rabbitmqQueue, { durable: true });
}

export async function closeRabbit() {
  await channel?.close();
  await connection?.close();
}

export function checkRabbit() {
  return channel?.checkQueue(config.rabbitmqQueue);
}

export function publishPracticeEvent(event) {
  channel.sendToQueue(
    config.rabbitmqQueue,
    Buffer.from(JSON.stringify(event)),
    { contentType: "application/json", persistent: true },
  );
}
