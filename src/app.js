const express = require("express");
const cors = require("cors");
const studentRoutes = require("./routes/studentRoutes");
const errorHandler = require("./middleware/errorHandler");
const ApiError = require("./errors/ApiError");

const app = express();

app.use(cors());
app.use(express.json());

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

const v1 = express.Router();
v1.use("/students", studentRoutes);
app.use("/api/v1", v1);

app.use((req, _res, next) => {
  next(new ApiError(404, "Not Found", `Nie znaleziono zasobu: ${req.method} ${req.originalUrl}`));
});

app.use(errorHandler);

module.exports = app;