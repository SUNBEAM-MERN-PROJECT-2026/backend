const express=require('express')

const db=require('../utils/db')
const { authenticate, authorize } = require('../auth')
const router=express.Router()


router.get('/',authenticate,authorize("ADMIN","STAFF"),async (req,res)=>{
    const sql="Select * from modules"
    const [result]=await db.execute(sql)
    res.json(result)
})

router.get('/:moduleid',authenticate,authorize("ADMIN","STAFF"),async (req,res)=>{
    const sql="Select * from modules where module_id=?"
    const [result]=await db.execute(sql,[req.params.moduleid])
    res.json(result)
})

router.post('/',authenticate,authorize("ADMIN"),async (req,res)=>{
    const sql="insert into modules values(?,?,?,?,?,?)"
    const {module_id,course_id,module_name,description,planned_hours,status}=req.body
    const [result]=await db.execute(sql,[module_id,course_id,module_name,description,planned_hours,status])
    if(result.affectedRows===1){
        res.json(success(result))
    }
    else{
        res.json(error("module not saved"))
    }
})

router.put('/:moduleid',authenticate,authorize("ADMIN"),async (req,res)=>{
    const sql=`update modules set course_id=?, module_name=?, description=?, planned_hours=?, status=? where module_id=?`
    const {course_id, module_name, description, planned_hours,status} = req.body
    const [result]=await db.execute(sql,[course_id, module_name, description, planned_hours,status ,req.params.moduleid])
    if(result.affectedRows===1){
        res.json(success(result))
    }
    else{
        res.json(error("module not updated"))
    }
})

router.patch('/:moduleid/newstatus/:status',authenticate,authorize("ADMIN"),async (req,res)=>{
    const sql="update modules set status=? where module_id=?"
    const [result]=await db.execute(sql,[req.params.status , req.params.moduleid])
    if(result.affectedRows===1){
        res.json(success(result))
    }
    else{
        res.json(error("module status not updated"))
    }
})

router.delete('/:moduleid',authenticate,authorize("ADMIN"),async (req,res)=>{
    const sql='delete from modules where module_id=?'
    const [result]=await db.execute(sql,[req.params.moduleid])
    if(result.affectedRows===1){
        res.json(success(result))
    }
    else{
        res.json(error("module not deleted"))
    }
})

module.exports=router