import express from "express";
import multer from "multer";
import { supabase } from "../supabaseClient.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/", upload.single("audio"), async (req, res) => {
  try {
    console.log("📥 /tracks called");

    if (!req.file) {
      return res.status(400).json({ error: "No audio file uploaded" });
    }

    const { category_id, title, artist } = req.body;

    if (!category_id) {
      return res.status(400).json({ error: "category_id required" });
    }

    const fileExt = req.file.originalname.split(".").pop();
    const fileName = `${Date.now()}.${fileExt}`;

    console.log("⬆ Uploading to Supabase Storage:", fileName);

    // 🔐 Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from("audio")
      .upload(fileName, req.file.buffer, {
        contentType: req.file.mimetype,
      });

    if (uploadError) {
      console.error("❌ Storage upload failed:", uploadError);
      return res.status(500).json({
        error: "Storage upload failed",
        details: uploadError.message,
      });
    }

    // 📎 Get public URL
    const { data: publicUrlData } = supabase.storage
      .from("audio")
      .getPublicUrl(fileName);

    const file_url = publicUrlData.publicUrl;

    console.log("✅ File URL:", file_url);

    // 📝 Insert DB record
    const { data, error: dbError } = await supabase
      .from("tracks")
      .insert([
        {
          title: title || "Untitled",
          artist: artist || null,
          file_url,
          category_id,
        },
      ])
      .select()
      .single();

    if (dbError) {
      console.error("❌ DB insert failed:", dbError);
      return res.status(500).json({
        error: "DB insert failed",
        details: dbError.message,
      });
    }

    console.log("🎵 Track saved:", data.id);

    res.json({
      success: true,
      track: data,
    });

  } catch (err) {
    console.error("🔥 Server crash:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
