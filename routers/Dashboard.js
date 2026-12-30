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

router.get("/staff",authenticate,authorize("STAFF"), async(req,res) =>{
      const staffId = req.user.id
     const sql = `SELECT
                s.total_schedules,
                s.upcoming_schedules,
                s.completed_schedules,
                s.missed_schedules,

                t.total_logs,
                t.approved_logs,
                t.pending_logs,
                t.rejected_logs,
                t.total_approved_hours

            FROM
            (
                SELECT
                    COUNT(*) AS total_schedules,

                    COUNT(CASE
                        WHEN s.status = 'ALLOTTED'
                        AND TIMESTAMP(s.schedule_date, s.start_time)
                            >= CURRENT_TIMESTAMP
                        THEN 1
                    END) AS upcoming_schedules,

                    COUNT(CASE
                        WHEN s.status = 'COMPLETED'
                        THEN 1
                    END) AS completed_schedules,

                    COUNT(CASE
                        WHEN s.status = 'ALLOTTED'
                        AND TIMESTAMP(s.schedule_date, s.end_time)
                            < CURRENT_TIMESTAMP
                        AND l.log_id IS NULL
                        THEN 1
                    END) AS missed_schedules

                FROM schedules s

                LEFT JOIN teaching_logs l
                ON s.schedule_id = l.schedule_id
                AND s.staff_id = l.staff_id

                WHERE s.staff_id = ?

            ) AS s

            CROSS JOIN
            (
                SELECT
                    COUNT(*) AS total_logs,

                    COUNT(CASE WHEN status = 'APPROVED'
                        THEN 1 END) AS approved_logs,

                    COUNT(CASE WHEN status = 'PENDING'
                        THEN 1 END) AS pending_logs,

                    COUNT(CASE WHEN status = 'REJECTED'
                        THEN 1 END) AS rejected_logs,

                    COALESCE(
                        SUM(CASE WHEN status = 'APPROVED'
                            THEN hours_completed
                            ELSE 0 END), 0
                    ) AS total_approved_hours

                FROM teaching_logs
                WHERE staff_id = ?

            ) AS t`

            const [result] = await db.execute(sql,[req.user.id,req.user.id])
            res.json(success({
                ...result[0],
                total_approved_hours:
                Number(result[0].total_approved_hours)
            }
            )

            )



})



module.exports=router