const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const amqp = require('amqplib');

const app=express();
app.use(bodyParser.json());
const port=3001;

mongoose.connect('mongodb://mongo:27017/tasks')
.then(() => {
    console.log('Connected to MongoDB');
 }).catch((err) => {
    console.error('Error connecting to MongoDB', err);
 });

 const TaskSchema = new mongoose.Schema({
     title: String,
     description: String,
     userId: String,
     createdAt:{
        type: Date,
        default: Date.now
     }
 });

const Task = mongoose.model('Task', TaskSchema);

let channel, connection;

async function connectRabbitMQWithRetry(retries = 5, delay = 3000) {
    while(retries){
        try{
            connection = await amqp.connect('amqp://rabbitmq');
            channel = await connection.createChannel();
            await channel.assertQueue('task_created');
            console.log('Connected to RabbitMQ');
            return
        } catch (error) {
            console.error('Error connecting to RabbitMQ', error.message);
            retries--;
            console.log(`Retrying to connect to RabbitMQ... Attempts left: ${retries}`);
            if (retries === 0) {
                throw new Error('Failed to connect to RabbitMQ');
            }
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
}

app.get('/tasks', async(req,res)=>{
    const tasks = await Task.find();
    res.send(tasks);
})

app.post('/tasks', async(req, res) => {
    const { title, description, userId } = req.body;
    try {
        const task = new Task({ title, description, userId });
        await task.save();

        const message = {
            taskId: task._id,
            title: task.title,
            userId: task.userId
        };

        channel.sendToQueue('task_created', Buffer.from(
            JSON.stringify(message)
        ));

        res.status(201).send(task);
    } catch (error) {
        console.error('Error creating task', error);
        res.status(503).json({ error: 'Internal Server Error' });  
    }        
});

app.listen(port,()=>{
    console.log(`Task Server is running on port ${port}`);
    connectRabbitMQWithRetry()
});