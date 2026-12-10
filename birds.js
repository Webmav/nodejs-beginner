const express = require("express");
const router = express.Router({ mergeParams: true});

const timeLog = (req, res, next) => {
    console.log("Time : ", Date.now());
    next()
}
router.use(timeLog);

router.get("/", (req, res) => {
    res.send("Birds homepage");
});

router.get("/about", (req, res) => {
    res.send("About birds");
});

module.exports = router;