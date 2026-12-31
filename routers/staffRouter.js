const express=require('express')
const bcrypt=require('bcrypt')
const db=require('../utils/db')
const { authenticate, authorize } = require('../auth')
const router=express.Router()
const {success,error}=require('../utils/apiResponse')

router.get("/add",authenticate,authorize("ADMIN"),(req,res)=>{

})