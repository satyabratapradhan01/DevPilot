import express from "express";
import { billingConfig, createOrder, verifyPayment } from "../controllers/billingController";
import { uploadFile } from "../controllers/uploadController";
import { requireAuth } from "../middleware/authMiddleware";
import { githubConnectUrl, githubDisconnect, githubPush, githubStatus, publishSite } from "../controllers/shipController";

const billingRouter = express.Router();
billingRouter.get("/config", billingConfig);
billingRouter.post("/order", requireAuth, createOrder);
billingRouter.post("/verify", requireAuth, verifyPayment);

export const uploadRouter = express.Router();
uploadRouter.post("/", requireAuth, uploadFile);

export const shipRouter = express.Router();
shipRouter.get("/github/status", requireAuth, githubStatus);
shipRouter.post("/github/connect", requireAuth, githubConnectUrl);
shipRouter.post("/github/disconnect", requireAuth, githubDisconnect);
shipRouter.post("/github/push", requireAuth, githubPush);
shipRouter.post("/publish", requireAuth, publishSite);

export default billingRouter;
