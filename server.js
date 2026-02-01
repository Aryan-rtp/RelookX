const app = require("./src/app");
const connecttodb = require("./src/db/db");
require("dotenv").config();


connecttodb();
app.listen((3000),()=>{
    console.log("Server Start at Port no 3000");
})