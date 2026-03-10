const express = require("express");
const mongoose = require("mongoose");

const app = express();

app.use(express.json());

// MongoDB connect
mongoose.connect("mongodb+srv://charitha:charitha@cluster0.dowssck.mongodb.net/PACE")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

app.get("/", (req, res) => {
    res.send("Server is running...");
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});