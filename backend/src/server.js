import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import routes from "./routes.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
app.use(express.json());

app.get("/api/health", (_, res) => res.json({ status: "OK" }));
app.use("/api", routes);

app.use((err, _, res, __) => {
  res.status(err.status || 400).json({ message: err.message || "Server error" });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`Backend running on ${port}`));
  })
  .catch((err) => {
    console.error("DB connection error:", err);
    process.exit(1);
  });
