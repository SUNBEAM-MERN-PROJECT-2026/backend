const mysql=require("mysql2/promise")
require("dotenv").config()

const db= mysql.createPool({
    host:process.env.DB_HOST,
    port:process.env.DB_PORT,
    password:process.env.DB_PASSWORD,
    user:process.env.DB_USER,
    database:process.env.DB_APPDB,
    connectionLimit:10,
    waitForConnections:true,
    allowPublicKeyRetrieval: true,
    queueLimit:0
})

module.exports=db