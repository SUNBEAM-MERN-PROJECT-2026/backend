const express = require('express')
const db = require("../utils/db")
const { success, error } = require("../utils/apiResponse")
const { authenticate, authorize } = require('../auth')
const jwt = require('jsonwebtoken')
const bcrypt=require('bcrypt')

const router = express.Router()


router.get('/', authenticate, authorize("ADMIN"), async (req, res) => { 
    const sql = "Select * from users"
    const [result] = await db.execute(sql)
    res.json(result)
})

router.get('/:userid',authenticate, async (req, res) => {
    if (req.user.role !== "ADMIN" &&
        req.user.id !== Number(req.params.userid)) {

        return res.status(403).json(error("Forbidden"))
    }
    const sql = "Select * from users where user_id=?"
    const [result] = await db.execute(sql, [req.params.userid])
    res.json(result)
})

router.post('/',authenticate,authorize("ADMIN"), async (req, res) => {
    const sql = "insert into users values(?,?,?,?,?,?,?,?)"
    const { user_id, name, email, password, phone, designation, role, status } = req.body

    const hashpass=await bcrypt.hash(password,10)
    const [result] = await db.execute(sql, [user_id, name, email, hashpass, phone, designation, role, status])
    if (result.affectedRows === 1) {
        res.json("User Saved")
    }
    else {
        res.json("User not saved")
    }
})

router.post('/signin', async (req, res) => {
    const { email, password } = req.body
    const sql = "select * from users where email=?"
    const [result] = await db.execute(sql, [email])

    if (result.length === 0) {
        res.json(error("Invalid Email or password"))
        return
    }


    const user = result[0]
    
    if (user.status === "INACTIVE") {
    res.json(error("Your account is inactive"))
    return
}       

    const encpass=user.password
    const ismatch=await bcrypt.compare(password,encpass)
    if (ismatch) {
        const token = jwt.sign({ id: user.user_id, role: user.role }, process.env.JWT_SECRET)
        res.json(success({
            token,
            id: user.user_id,
            role: user.role,
            name: user.name,
            email: user.email
        }))




    } else {
        res.json(error("Invalid Email or Password"))
    }

})



router.put('/:userid',authenticate,authorize("ADMIN"), async (req, res) => {
    const sql = "update users set name=?, email=?, password=?, phone=?, designation=?, role=?, status=? where user_id=?"
    const { name, email, password, phone, designation, role, status } = req.body
    const [result] = await db.execute(sql, [name, email, password, phone, designation, role, status, req.params.userid])
    if (result.affectedRows === 1) {
        res.json("User updated")
    }
    else {
        res.json("User not updated")
    }
})

router.patch('/:userid/newstatus/:status',authenticate,authorize("ADMIN"), async (req, res) => {
    const sql = "update users set status=? where user_id=?"
    const [result] = await db.execute(sql, [req.params.status, req.params.id])
    if (result.affectedRows === 1) {
        res.json("User status updated")
    }
    else {
        res.json("User status not updated")
    }
})

router.delete('/',authenticate,authorize("ADMIN","STAFF"), async (req, res) => {
    const sql = "update users SET status='INACTIVE' WHERE user_id=?"
    const [result] = await db.execute(sql, [req.user.id])
    if (result.affectedRows === 1) {
        res.json("User deactivated successfully")
    }
    else {
        res.json("User not deactivated")
    }
})


module.exports = router