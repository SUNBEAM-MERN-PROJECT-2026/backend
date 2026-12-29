const express=require('express')

const db=require('../utils/db')
const { authenticate, authorize } = require('../auth')
const { success, error } = require("../utils/apiResponse")  
const router=express.Router()


router.get('/',authenticate,authorize("ADMIN","STAFF"),async (req,res)=>{
    const sql="Select * from courses"
    const [result]=await db.execute(sql)
    res.json(success(result))
})

router.get('/:courseid',authenticate,authorize("ADMIN","STAFF"),async (req,res)=>{
    const sql="Select * from courses where course_id=?"
    const [result]=await db.execute(sql,[req.params.courseid])
    res.json(result)
})

router.post('/',authenticate,authorize("ADMIN"),async (req,res)=>{
    const sql="insert into courses values(?,?,?,?,?,?,?)"
    const {course_id,course_name,description,start_date,end_date,total_planned_hours,status}=req.body
    const [result]=await db.execute(sql,[course_id,course_name,description,start_date,end_date,total_planned_hours,status])
    if(result.affectedRows===1){
        res.json(success(result))
    }
    else{
        res.json(error("course not saved"))
    }
})

router.put('/:courseid',authenticate,authorize("ADMIN"),async (req,res)=>{
    const sql="update courses set course_name=?, description=?, start_date=?, end_date=?, total_planned_hours=?, status=? where course_id=?"
    const {course_name,description,start_date,end_date,total_planned_hours,status} = req.body
    const [result]=await db.execute(sql,[course_name,description,start_date,end_date,total_planned_hours,status, req.params.courseid])
    if(result.affectedRows===1){
        res.json(success(result))
    }
    else{
        res.json(error("course not updated"))
    }
})

router.patch('/:courseid/newstatus/:status',authenticate,authorize("ADMIN"),async (req,res)=>{
    const sql="update courses set status=? where course_id=?"
    const [result]=await db.execute(sql,[req.params.status , req.params.courseid])
    if(result.affectedRows===1){
       res.json(success(result))
    }
    else{
        res.json(error("course status not updated"))
    }
})

router.delete('/:courseid',authenticate,authorize("ADMIN"),async (req,res)=>{
    const sql='update courses set status="COMPLETED" where course_id=?'
    const [result]=await db.execute(sql,[req.params.courseid])
    if(result.affectedRows===1){
        res.json(success(result))
    }
    else{
        res.json(error("course not deleted"))
    }
})


module.exports=router