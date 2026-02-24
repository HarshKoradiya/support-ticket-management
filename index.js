import express from 'express'
import auth from './routes/auth.js'
import bodyParser from 'body-parser';
import users from './routes/users.js';
import tickets from './routes/tickets.js'



const app = express();
app.use(express.json(bodyParser.json))
app.use('/auth',auth)
app.use('/users',users)
app.use('/tickets',tickets)

app.listen(3000,()=>{
    console.log("Server started at 3000")
})