const mongoose= require('mongoose')

const connectionString= process.env.dbConnection

mongoose.connect(connectionString).then(res=>{
    console.log("MongoDB database connected to bookstore server");

}).catch(eror=>{
    console.log("connection failed",error)
})