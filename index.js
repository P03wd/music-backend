import dotenv from "dotenv";
dotenv.config(); // 👈 MUST be first
console.log("ENV FROM INDEX:", {
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY
});


import express from "express";
import cors from "cors";

import tracksRouter from "./routes/tracks.js";
import categoriesRouter from "./routes/categories.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/tracks", tracksRouter);
app.use("/categories", categoriesRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
