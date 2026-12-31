const express = require('express')
const db = require("../utils/db")
const { success, error } = require("../utils/apiResponse")
const { authenticate, authorize } = require('../auth')
const jwt = require('jsonwebtoken')
const router = express.Router()
const SESSION_TYPES = ['LECTURE', 'LAB', 'LECTURE + LAB']

const SCHEDULE_STATUSES = [
    'ALLOTTED',
    'COMPLETED',
    'MISSED',
    'CANCELLED'
];


const checkScheduleConflict = async (
    staffId,
    scheduleDate,
    startTime,
    endTime,
    scheduleId = null
) => {

    let sql = `
        SELECT schedule_id
        FROM schedules
        WHERE staff_id = ?
        AND schedule_date = ?
        AND start_time < ?
        AND end_time > ?
    `

    const params = [
        staffId,
        scheduleDate,
        endTime,
        startTime
    ]

    if (scheduleId !== null) {
        sql += ` AND schedule_id != ?`
        params.push(scheduleId)
    }

    const [result] = await db.execute(sql, params)

    return result.length > 0
}
router.post("/add", authenticate, authorize("ADMIN"), async (req, res) => {
    const { courseId, moduleId, staffId, scheduleDate, startTime, endTime, sessionType, topic, status } = req.body
    if (
        !courseId ||
        !moduleId ||
        !staffId ||
        !scheduleDate ||
        !startTime ||
        !endTime ||
        !sessionType ||
        !topic
    ) {
        return res.status(400).json(
            error("All required fields must be provided")
        );
    }
    
    
    if (!SESSION_TYPES.includes(sessionType)) {
        return res.json(
            error('Invalid session type')
        )
    }


    if (startTime >= endTime) {
        return res.status(400).json(
            error('End time must be after start time')
        )
    }

    const conflict = await checkScheduleConflict(
        staffId,
        scheduleDate,
        startTime,
        endTime
    )
    if (conflict) {
        return res.json(
            error('Staff member already has a schedule during this time')
        )
    }

    const sql = `INSERT INTO schedules (course_id, module_id,staff_id, schedule_date, start_time, end_time, session_type, topic, status,created_by)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?,?,?)`

    const [result] = await db.execute(sql, [courseId, moduleId, staffId, scheduleDate, startTime, endTime, sessionType, topic, status, req.user.id])

    return res.json(
            success("Schedule created successfully", {
                scheduleId: result.insertId
            })
        )
})

router.get("/all",authenticate,authorize("ADMIN"),async (req,res)=>{
    const [result]=await db.execute("select * from schedules")
    res.json(success(result))
})

router.get("/my",authenticate,authorize("STAFF"),async (req,res)=>{
    const id=req.user.id

    const [result]=await db.execute("select * from schedules where staff_id=?",[id])
    res.json(success(result))
})

router.get("/:schedule_id",authenticate,authorize("ADMIN","STAFF"),async (req,res)=>{
    const [result]=await db.execute("select * from schedules where schedule_id=?",[req.params.schedule_id])

    if(result.length===0){
        res.json(error("Schedule not found"))
    }else{
        res.json(success(result))
    }
})

router.put("/:schedule_id",authenticate,authorize("ADMIN"), async (req,res) => {
 const { courseId, moduleId, staffId, scheduleDate, startTime , endTime, sessionType,topic,status } = req.body

           if ( !courseId || !moduleId ||!staffId ||!scheduleDate ||!startTime ||!endTime ||!sessionType ||!topic ||  !status    ) 
            {
                return res.json(error('All required fields must be provided')  )                    
            }
   
                  if (!SESSION_TYPES.includes(sessionType)) {
                return res.json(error('Invalid session type') )
            }


            if (!SCHEDULE_STATUSES.includes(status)) {
                return res.json( error('Invalid schedule status')
                )
            }

            if (startTime >= endTime) {
                return res.json(error('End time must be after start time') )
            }


        const sql = "UPDATE schedules set course_id=?, module_id=?,staff_id=?, schedule_date=?, start_time=?, end_time=?,session_type=?,topic=?,status=? where schedule_id =?"
         const [result]=await db.execute(sql,[courseId, moduleId, staffId, scheduleDate, startTime , endTime, sessionType,topic,status,req.params.schedule_id])
         
         return res.json(
            success({count:result.affectedRows})
        );


})

router.delete("/:schedule_id",authenticate,authorize("ADMIN"),async(req,res)=>{
 const sql =`update schedules set status="COMPLETED" where schedule_id =?`
 const [result]= await db.execute(sql,[req.params.schedule_id])  
 return res.json(success({count:result.affectedRows})) ;

     

} )

module.exports = router
