const amqp = require('amqplib');

async function start() {
    
        try{
            connection = await amqp.connect('amqp://rabbitmq');
            channel = await connection.createChannel();

            await channel.assertQueue('task_created');
            console.log('Notification Service connected to RabbitMQ');

            channel.consume('task_created', (msg) => {
                const taskData = JSON.parse(msg.content.toString());
                console.log("Notification: New Tasks:", taskData.title);
                console.log("Notification: New Tasks:", taskData);
                channel.ack(msg);
            })
        } catch (error) {
            console.error('Error connecting to RabbitMQ', error.message);
        }
    
}

start();