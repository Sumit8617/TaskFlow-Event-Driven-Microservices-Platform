const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');

const app=express();
app.use(bodyParser.json());
const port=3000;

mongoose.connect('mongodb://mongo:27017/user')
.then(() => {
    console.log('Connected to MongoDB');
 }).catch((err) => {
    console.error('Error connecting to MongoDB', err);
 });

const userSchema = new mongoose.Schema({
    name: String,
    email: String,
});

const User = mongoose.model('User', userSchema);

app.get('/users', async(req,res)=>{
    const users = await User.find();
    res.send(users);
})

app.post('/users', async(req, res) => {
    const { name, email } = req.body;
    try {
        const user = new User({ name, email });
        await user.save();
        res.status(201).send(user);
    } catch (err) {
        res.status(400).send(err);  
    }        
});

app.get('/',(req,res)=>{
    res.send('Hello World');
});

app.listen(port,()=>{
    console.log(`User Server is running on port ${port}`);
});