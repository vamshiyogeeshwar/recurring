


const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json());

// Routes
const recurringRoutes = require("./routes/recurringRoutes");
app.use("/api/recurring", recurringRoutes);

module.exports = app;

