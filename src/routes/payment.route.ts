import { Router } from "express";
import { idempotencyMiddleware } from "../middleware/idempotency.redis";
import crypto from "crypto";

const router = Router();

router.post("/pay", idempotencyMiddleware, async (req, res) => {
  await new Promise((r) => setTimeout(r, 300));
  return res.json({
    success: true,
    transactionId: crypto.randomUUID(),
  });
});

export default router;