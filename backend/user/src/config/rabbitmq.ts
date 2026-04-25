import amqp from "amqplib";
import dotenv from "dotenv";
dotenv.config();

let channel: amqp.Channel;

export const connectRabbitMQ = async () => {
    try {
        const connection = await amqp.connect({
            protocol: "amqp",
            hostname: process.env.RABBITMQ_HOST,
            port: 5672,
            username: process.env.RABBITMQ_USER,
            password: process.env.RABBITMQ_PASSWORD,
        });

        channel = await connection.createChannel();
        console.log("✅ Successfully connected to RabbitMQ");
    } catch (error) {
        console.error("❌ Failed to connect to RabbitMQ", error);
    }
};

export const publishToQueue = async (queueName: string, message: any) => {
    try {
        if (!channel) {
            throw new Error("❌ RabbitMQ Channel is not initialized");
        }

        await channel.assertQueue(queueName, { durable: true });

        const isSent = await channel.sendToQueue(
            queueName,
            Buffer.from(JSON.stringify(message)),
            {
                persistent: true,
            }
        );
        if (isSent) {
            console.log(`✅ Message sent to queue ${queueName}`);
        } else {
            console.error(`❌ Failed to send message to queue ${queueName}`);
        }
    } catch (error) {
        console.error("❌ Error publishing to queue", error);
    }
};
