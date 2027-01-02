const express = require("express")
const db = require("../utils/db")
const {success,error} = require("../utils/apiResponse")
const { authenticate, authorize } = require('../auth')

const router = express.Router()


router.post("/add", authenticate, authorize("STAFF"), async (req, res) => {

    const {
        scheduleId,
        topicsCovered,
        actualStartTime,
        actualEndTime,
        hoursCompleted,
        remarks
    } = req.body

    const staffId = req.user.id


    // Query 1: Check schedule ownership

    const sql = `SELECT * FROM schedules
                 WHERE schedule_id=? AND staff_id=?`

    const [result] = await db.execute(sql, [scheduleId, staffId])

    if (result.length === 0) {
        res.status(403).json(error("Schedule not assigned to you"))
        return
    }


    // Query 2: Check duplicate teaching log

    const sql2 = "SELECT * FROM teaching_logs WHERE schedule_id=?"

    const [existing_log] = await db.execute(sql2, [scheduleId])

    if (existing_log.length > 0) {
        res.status(409).json(error("Teaching log already exists"))
        return
    }


    // Query 3: Insert teaching log

    const sql3 = `INSERT INTO teaching_logs
                  (schedule_id, staff_id, topics_covered,
                   actual_start_time, actual_end_time,
                   hours_completed, remarks, status)
                  VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING')`

    const [insertResult] = await db.execute(sql3, [
        scheduleId,
        staffId,
        topicsCovered,
        actualStartTime,
        actualEndTime,
        hoursCompleted,
        remarks
    ])

    if (insertResult.affectedRows === 1) {
        res.status(201).json(success({
            message: "Teaching log submitted successfully",
            status: "PENDING"
        }))
    }
    else {
        res.json(error("Teaching log not submitted"))
    }

})


router.get("/my",authenticate,authorize("STAFF"),async (req,res)=>{
    const staffId = req.user.id
    const sql = "select * from teaching_logs where staff_id = ?"
    const [result] = await db.execute(sql,[staffId])

    res.json(result)


})

router.get("/all",authenticate,authorize("ADMIN"), async (req,res)=>{
    const sql = "select * from teaching_logs"
    const [result] = await db.execute(sql)

    res.json(result)


})



router.get("/:logId",authenticate,authorize("ADMIN","STAFF"), async (req,res)=> {
    const logId = req.params.logId
    const sql = "select * from teaching_logs where log_id=?"
    const [result] = await db.execute(sql, [logId])
    if(result.length === 0){
        res.status(404).json(error("teaching log not found..."))
        return
    }
    if(req.user.role!= "ADMIN" && req.user.id != result[0].staff_id){
        res.json(error("forbidden..."))
        return 
    }


    res.json(result[0])
})


    router.put("/:logId",authenticate,authorize("STAFF"),async (req,res)=>{
      const logId = req.params.logId
      const staffId = req.user.id
        
      const {topicsCovered,
        actualStartTime,
        actualEndTime,
        hoursCompleted,
        remarks}  = req.body
    
     const sql  = `UPDATE teaching_logs SET
                topics_covered = ?,
                actual_start_time = ?,
                actual_end_time = ?,
                hours_completed = ?,
                remarks = ?,
                status = 'PENDING',
                reviewed_by = NULL,
                reviewed_at = NULL,
                rejection_reason = NULL
             WHERE log_id = ?
             AND staff_id = ?
             AND status IN ('PENDING', 'REJECTED')`
    

       const[result] = await db.execute(sql,[topicsCovered,
        actualStartTime,
        actualEndTime,
        hoursCompleted,
        remarks,
        logId,
        staffId])
        if(result.affectedRows===1){
        res.json("teaching log updated...")    
        
        }else{
            res.status(403).json(error("log not found..."))
        }
        



})


router.delete("/:logId",authenticate,authorize("STAFF"),async (req,res)=>{
    const logId = req.params.logId
    const staffId = req.user.id

    console.log("DELETE route reached")
    console.log("Log ID:", logId)
    console.log("Staff ID:", staffId)
    console.log("Role:", req.user.role)

   const sql = `delete from teaching_logs 
                where log_id = ?
                and staff_id = ?
                and status in('PENDING','REJECTED')`

   const [result] = await db.execute(sql,[logId,staffId])
   
   if(result.affectedRows===1){
    res.json(success("teaching log successfully deleted"))
   }else{
    res.status(403).json(error("teaching log cant be deleted"))
   }
})


router.put("/:logId/review", authenticate, authorize("ADMIN"), async (req,res)=>{

    const logId = req.params.logId
    const adminId = req.user.id
    const {status, rejectionReason} = req.body || {}

    // Approve teaching log
    if(status === "approved"){

        const sql = `UPDATE teaching_logs l
                     JOIN schedules s
                     ON l.schedule_id = s.schedule_id
                     AND l.staff_id = s.staff_id

                     SET l.status = 'APPROVED',
                         l.reviewed_by = ?,
                         l.reviewed_at = NOW(),
                         l.rejection_reason = NULL,
                         s.status = 'COMPLETED'

                     WHERE l.log_id = ?
                     AND l.status = 'PENDING'`

        const [result] = await db.execute(sql,[adminId,logId])

        if(result.affectedRows > 0){
            res.json(success("Teaching log approved successfully"))
        }
        else{
            res.status(403).json(error("Teaching log cannot be approved"))
        }
    }

    // Reject teaching log
    else if(status === "rejected"){

        if(typeof rejectionReason !== "string" || !rejectionReason.trim()){
            res.status(400).json(error("Rejection reason is required"))
            return
        }

        const sql = `UPDATE teaching_logs SET
                        status = 'REJECTED',
                        reviewed_by = ?,
                        reviewed_at = NOW(),
                        rejection_reason = ?
                     WHERE log_id = ?
                     AND status = 'PENDING'`

        const [result] = await db.execute(sql,[
            adminId,
            rejectionReason,
            logId
        ])

        if(result.affectedRows === 1){
            res.json(success("Teaching log rejected successfully"))
        }
        else{
            res.status(403).json(error("Teaching log cannot be rejected"))
        }
    }

    // Invalid status
    else{
        res.status(400).json(error("Invalid status"))
    }

})      






module.exports = router