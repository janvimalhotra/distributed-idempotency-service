import { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import Redis from "ioredis";

const redis = new Redis();
const TTL = 300;

export const idempotencyMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const key = req.header("Idempotency-Key");
  if (!key) return res.status(400).json({ message: "Idempotency-Key required" });

  const hash = crypto
    .createHash("sha256")
    .update(JSON.stringify(req.body))
    .digest("hex");

  const redisKey = `idempo:${key}`;

  const lock = await redis.set(
    redisKey,
    JSON.stringify({ status: "IN_PROGRESS", hash }),
    "NX",
    "EX",
    TTL
  );

  if (!lock) {
    const cached = await redis.get(redisKey);
    if (!cached) return next();

    const record = JSON.parse(cached);
    if (record.hash !== hash) {
      return res.status(409).json({ message: "Payload conflict" });
    }
    if (record.status === "COMPLETED") {
      return res.json(record.response);
    }
    return res.status(202).json({ message: "Processing" });
  }

  const originalJson = res.json.bind(res);
  res.json = async (body: any) => {
    await redis.set(
      redisKey,
      JSON.stringify({ status: "COMPLETED", hash, response: body }),
      "EX",
      TTL
    );
    return originalJson(body);
  };

  next();
};