const express = require('express')

const router = express.Router()

router.get("/", async (req,res)=> {
    res.json("server started successfully...")    


})




module.exports = router