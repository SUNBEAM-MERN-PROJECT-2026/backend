require("dotenv").config()
const db = require("../utils/db")

const { success, error } = require("../utils/apiResponse")

const express = require("express")
const { authenticate, authorize } = require("../auth")

const router = express.Router()

router.get('/admin',authenticate,authorize('ADMIN') ,async (req, res) => {
    const [[staffStats]] = await db.execute(`select count(*) as active_staff from users where role="staff" and status="active"`)

    const [[CourseStats]] = await db.execute(`select count(*) as total_courses,
                                            count(case when status="ONGOING"
                                            then 1 END) AS ongoing_courses,
                                            count(case when status="UPCOMING"
                                            then 1 end) as upcoming_courses
                                            from courses 
                                            `)

    const [[scheduleStats]] = await db.execute(`select count(s.schedule_id) as total_schedules,
                                            count(case when t.status="APPROVED"
                                            then 1 end) as completed_status
                                             from schedules s
                                             left join teaching_logs t 
                                             on s.schedule_id=t.schedule_id`)

    const [[teaching_logs_stats]] = await db.execute(`SELECT
                                                        COUNT(*) AS total_logs,

                                                        COUNT(CASE WHEN status = 'APPROVED'
                                                        THEN 1 END) AS approved_logs,

                                                        COUNT(CASE WHEN status = 'PENDING'
                                                        THEN 1 END) AS pending_logs,

                                                        COUNT(CASE WHEN status = 'REJECTED'
                                                        THEN 1 END) AS rejected_logs,

                                                        COALESCE(SUM(CASE WHEN status = 'APPROVED'
                                                        THEN hours_completed ELSE 0 END), 0)
                                                        AS total_approved_hours

                                                        FROM teaching_logs;`)

    res.json(success({
        active_staff: staffStats.active_staff,
        CourseStats,
        scheduleStats,
        teaching_logs_stats
    }))

})

module.exports=router