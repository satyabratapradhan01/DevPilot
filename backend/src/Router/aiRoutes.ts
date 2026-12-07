import express from "express";
import detectTemplate from "../controllers/templateController";
import generateProject from "../controllers/chatController";
const aiRouter = express.Router();

aiRouter.post("/template", detectTemplate);
aiRouter.post("/chat", generateProject);

export default aiRouter;