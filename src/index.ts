import express from "express"
import { requestCountMiddleware } from "./moniter/requestCount";
import client from 'prom-client'
const app = express();
app.use(express.json())

app.use(requestCountMiddleware)

app.get('/user',(req , res)=>{

    let user = {
        name:"prometheus"
    }

    res.json({res:user})
})

app.get('/metrics',async (req,res)=>{
    const metrics =  await client.register.metrics()
    res.set('content-type' , client.register.contentType)
    res.end(metrics)
})

app.listen(3000)