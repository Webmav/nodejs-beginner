const express = require("express")
const app = express();
const PORT = 1111;

app.get("/", (req, res) => {
    res.send("Hello World")
})

app.listen(PORT, () => {
    console.log(`Example app running on port : ${PORT}`)
})