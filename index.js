//import dotenv rxpress cors
//loads .env file contents into process.env

require('dotenv').config()
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const express=require('express')
const cors= require('cors')
const router=require('./Routes/route')
require('./config/db')


const bookServer= express()

//use cors
bookServer.use(cors())

//middleware that only parses json and only looks at requests were the content -type header matches the type option
bookServer.use(express.json())

//use router
bookServer.use(router)


//This is a built-in middleware function in Express. It serves static files and is based on serve-static.
bookServer.use('/uploads',express.static('./uploads'))

//port
const PORT=process.env.PORT

bookServer.listen(PORT,()=>{
    console.log(`book-server started running at PORT:${PORT}`);

})

bookServer.post('/',(req,res)=>{
    res.status(200).send('post request')
})