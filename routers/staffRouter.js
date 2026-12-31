const express = require('express')
const bcrypt = require('bcrypt')
const db = require('../utils/db')
const { authenticate, authorize } = require('../auth')
const router = express.Router()
const { success, error } = require('../utils/apiResponse')

router.post("/add", authenticate, authorize("ADMIN"), async (req, res) => {
    const { name, email, password, phone, designation } = req.body
    const hashpass = await bcrypt.hash(password, 10)
    const sql = `INSERT INTO users
            (name, email, password, phone, designation, role, status)
            VALUES (?, ?, ?, ?, ?, 'STAFF', 'ACTIVE')`

    const [result] = await db.execute(sql, [name, email, hashpass, phone, designation])
    if (result.affectedRows === 1) {
        res.json(success(result))
    }
    else {
        res.json(error("Staff not created"))
    }
})


router.get("/all", authenticate, authorize("ADMIN"), async (req, res) => {
    const sql = `select * from users where role="STAFF" `
    const [result] = await db.execute(sql)
    res.json(success(result))
})

router.get("/:staffId", authenticate, authorize("ADMIN"), async (req, res) => {
    const sql = `select * from users where role="STAFF" and user_id=?`
    const [result] = await db.execute(sql, [req.params.staffId])

    res.json(success(result))
})

router.put("/update/:staffId", authenticate, authorize("ADMIN"), async (req, res) => {
    const { name, email, phone, designation } = req.body

    const sql = ` UPDATE users SET name = ?, email = ?, phone = ?,designation = ? WHERE user_id = ? AND role = 'STAFF' `

    const [result] = await db.execute(sql, [name, email, phone, designation, req.params.staffId])
    if (result.length === 0) {
        return res.json(error("Staff not updated"))
    }
    res.json(success({ count: result.affectedRows }))
})

router.delete("/deactivate/:staffId", authenticate, authorize("ADMIN"), async (req, res) => {
    const sql = `update users set status="INACTIVE" where user_id=? and role="STAFF"`
    const [result] = await db.execute(sql, [req.params.staffId])
    if (result.length === 0) {
        return res.json(error("Staff not deactivated"))
    }
    res.json(success("users deactivate successfully"))
    
})

router.patch("/:staffId", authenticate, authorize("ADMIN"), async (req, res) => {
    try {
        const sql = `update users set status="ACTIVE" where user_id=? and role="STAFF"`
        const [result] = await db.execute(sql, [req.params.staffId])
        if (result.affectedRows === 0) {
           return res.json(error("Staff not found "))
        }
        res.json(success("User activate successfully"))
    } catch (err) {
        res.json(error(err))
    }
})
module.exports = router