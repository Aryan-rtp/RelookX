const mongoose = require("mongoose")

function connecttodb(){
    mongoose.connect(process.env.MONGO_DB)
    .then(console.log("db connect"))
}

module.exports=connecttodb;