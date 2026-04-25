import amqp from "amqplib";
import nm from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

export const startSendOtpConsumer = async () => {
    try {
        const connection = await amqp.connect({
            protocol: "amqp",
            hostname: process.env.RABBITMQ_HOST,
            port: 5672,
            username: process.env.RABBITMQ_USER,
            password: process.env.RABBITMQ_PASSWORD,
        });
        const channel = await connection.createChannel();
        const queueName = "send-otp";
        await channel.assertQueue(queueName, { durable: true });

        console.log(
            "✅ Mail Service Consumer Started, Listening for OTP Emails"
        );

        channel.consume(queueName, async (msg) => {
            if (msg) {
                const { to, subject, body } = JSON.parse(
                    msg.content.toString()
                );
                const transporter = nm.createTransport({
                    host: "smtp.gmail.com",
                    port: 465,
                    auth: {
                        user: process.env.SMTP_USER,
                        pass: process.env.SMTP_PASS,
                    },
                });
                await transporter.sendMail({
                    from: "chat-app",
                    to,
                    subject,
                    text: body,
                });

                console.log(`✅ OTP Email sent to ${to}`);
                channel.ack(msg);
            }
        });
    } catch {
        console.error("❌ Failed to start RabbitMQ Consumer");
    }
};
