import express from "express";
import { supabase } from "../supabaseClient.js";

const router = express.Router();

// GET /categories → list all categories
router.get("/", async (req, res) => {
  try {
    const { data, error } = await supabase.from("categories").select("*");
    if (error) throw error;
    res.json({ success: true, categories: data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
