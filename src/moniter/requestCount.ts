import { NextFunction, Request, Response } from "express";
import client from "prom-client"

// this file moniters -  counter , gauge and histogram

const requestCounter = new client.Counter({
    name:'http_request_total',
    help:'total no of http request',
    labelNames:['method','route','status_code']
})

const activeRequestGauge  = new client.Gauge({
    name:"active_request",
    help:"no of active requests"
})

const timeRequestDuration = new client.Histogram({
    name:"http_request_duration_ms",
    help:"Duration of http request in ms",
    labelNames:['method','route','code'],
    buckets:[0.1,5,15,50,100,300,500,1000,3000]
})

export const requestCountMiddleware = (req:Request,res:Response,next:NextFunction)=>{

    const startTime = Date.now()
    activeRequestGauge.inc()

    res.on('finish',()=>{
        const endTime = Date.now()
        const duration = endTime-startTime

        requestCounter.inc({
            method:req.method,
            route:req.route?req.route.path:req.path,
            status_code:res.statusCode
        })

        timeRequestDuration.observe({
            method:req.method,
            route:req.route?req.route.path:req.route,
            code:res.statusCode
        },duration)

        activeRequestGauge.dec()

    })
    next()
}

