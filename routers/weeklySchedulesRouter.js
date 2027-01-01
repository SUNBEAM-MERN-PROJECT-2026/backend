const express = require('express')
const db = require("../utils/db")
const { success, error } = require("../utils/apiResponse")
const { authenticate, authorize } = require('../auth')

const router = express.Router()

router.post("/add", authenticate, authorize("ADMIN"), async (req, res) => {
    try {
        const {
            course_id,
            module_id,
            start_date,
            end_date,
            working_days,
            sessions
        } = req.body

        const created_by = req.user?.user_id ?? req.user?.id ?? req.body.created_by

        if (
            course_id === undefined ||
            module_id === undefined ||
            !start_date ||
            !end_date ||
            !working_days ||
            !sessions ||
            created_by === undefined
        ) {
            return res.status(400).json(error("Missing required fields in request body"))
        }

        const sql = `
            INSERT INTO weekly_schedules
                (course_id, module_id, start_date, end_date, working_days, sessions, created_by)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `

        const [result] = await db.execute(sql, [
            course_id,
            module_id,
            start_date,
            end_date,
            JSON.stringify(working_days),
            JSON.stringify(sessions),
            created_by
        ])

        if (result.affectedRows === 1) {
            return res.json(success("weekly schedule added", { weekly_schedule_id: result.insertId }))
        } else {
            return res.json(error("schedule not added"))
        }
    } catch (err) {
        console.error(err)
        return res.status(500).json(error(err.message))
    }
})

router.get("/all", authenticate, authorize("ADMIN"), async (req, res) => {
    try {
        const sql = `SELECT * FROM weekly_schedules`
        const [result] = await db.execute(sql)
        return res.json(success(result))
    } catch (err) {
        console.error(err)
        return res.status(500).json(error(err.message))
    }
})

router.get("/:id", authenticate, authorize("ADMIN"), async (req, res) => {
    try {
        const sql = `SELECT * FROM weekly_schedules WHERE weekly_schedule_id = ?`
        const [result] = await db.execute(sql, [req.params.id])

        if (result.length === 0) {
            return res.status(404).json(error("weekly schedule not found"))
        }

        return res.json(success(result[0]))
    } catch (err) {
        console.error(err)
        return res.status(500).json(error(err.message))
    }
})

router.put("/:id", authenticate, authorize("ADMIN"), async (req, res) => {
    try {
        const {
            course_id,
            module_id,
            start_date,
            end_date,
            working_days,
            sessions
        } = req.body

        if (
            course_id === undefined ||
            module_id === undefined ||
            !start_date ||
            !end_date ||
            !working_days ||
            !sessions
        ) {
            return res.status(400).json(error("Missing required fields in request body"))
        }

        const sql = `
            UPDATE weekly_schedules
            SET course_id = ?, module_id = ?, start_date = ?, end_date = ?, working_days = ?, sessions = ?
            WHERE weekly_schedule_id = ?
        `

        const [result] = await db.execute(sql, [
            course_id,
            module_id,
            start_date,
            end_date,
            JSON.stringify(working_days),
            JSON.stringify(sessions),
            req.params.id
        ])

        if (result.affectedRows === 1) {
            return res.json(success("weekly schedule updated"))
        } else {
            return res.status(404).json(error("weekly schedule not found"))
        }
    } catch (err) {
        console.error(err)
        return res.status(500).json(error(err.message))
    }
})

router.delete("/:id", authenticate, authorize("ADMIN"), async (req, res) => {
    try {
        const sql = `DELETE FROM weekly_schedules WHERE weekly_schedule_id = ?`
        const [result] = await db.execute(sql, [req.params.id])

        if (result.affectedRows === 1) {
            return res.json(success("Schedule deleted"))
        } else {
            return res.status(404).json(error("Schedule not deleted"))
        }
    } catch (err) {
        console.error(err)
        return res.status(500).json(error(err.message))
    }
})

module.exports = router
