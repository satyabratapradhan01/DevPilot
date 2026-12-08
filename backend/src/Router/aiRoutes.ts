import express from "express";
import detectTemplate from "../controllers/templateController";
import generateProject from "../controllers/chatController";
import streamProject from "../controllers/streamController";
const aiRouter = express.Router();

aiRouter.post("/template", detectTemplate);
aiRouter.post("/chat", generateProject);
aiRouter.post("/chat/stream", streamProject);

export default aiRouter;
