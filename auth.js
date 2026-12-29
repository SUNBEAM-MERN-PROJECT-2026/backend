const  Dotenv = require('dotenv').config
const jwt = require('jsonwebtoken')
const db = require('./utils/db')
require('dotenv').config
const { success,error } = require('./utils/apiResponse')

const authenticate = (req,res,next)=>{
    const token = req.headers.authorization?.split(" ")[1]
    if(!token){
        res.json(error("token not found"))
        return
    }

    req.user = jwt.verify(token, process.env.JWT_SECRET)
    console.log("new res", req.user, "by user", req.user)

     next()
}

const authorize = (...roles)=>{
    return (req,res,next)=>{
        if(!roles.includes(req.user.role)){
            res.json(error("forbidden"))
        }

        next()
    }
}



module.exports = {authenticate,authorize}