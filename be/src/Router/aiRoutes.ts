import express from "express";
import detectTemplate from "../controllers/templateController";
import generateProject from "../controllers/chatController";
const router = express.Router();

router.post("/template", detectTemplate);
router.post("/chat", generateProject);