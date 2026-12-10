require("dotenv").config();
const express = require("express")
const app = express();
const PORT = 1111;

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

const birds = require("./birds")
const ai = require("./my-openai-app/index")

app.get("/", (req, res) => {
    res.send("Hello World")
})

app.use("/birds", birds)
app.use("/ai", ai)

app.listen(PORT, () => {
    console.log(`Example app running on port : ${PORT}`)
})