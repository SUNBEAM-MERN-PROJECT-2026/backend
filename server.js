const express =require("express")
const dotenv = require("dotenv")

dotenv.config()
const userRouter=require("./routers/userRouters")
const courseRouter=require("./routers/courseRouters")
const moduleRouter=require("./routers/moduleRouter")
const dasboardRouter=require("./routers/Dashboard")
const testRouter = require("./routers/testroute")
const teachingLogrouter = require("./routers/teachingLogrouter")
const app= express()

app.use(express.json())
app.use("/users",userRouter)
app.use("/courses",courseRouter)
app.use("/modules",moduleRouter)
app.use("/dashboard",dasboardRouter)
app.use("/logs",teachingLogrouter)
app.use("/test",testRouter)





app.listen(process.env.PORT,(err)=>{
    if(!err){
        console.log(`Connected to ${process.env.PORT}`)
    }else{
        console.log("Error",err.message)
    }
})