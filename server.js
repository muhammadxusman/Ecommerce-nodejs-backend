const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const { sequelize } = require("./models/index.js");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth",require("./routes/auth.route"))

sequelize.sync({alter: true}).then(()=>console.log("Database synced successfully")).catch((err)=>console.error("Error syncing database:", err));


app.get("/",(req,res)=>{
    res.send("Ecommerce API is Running")
})

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});