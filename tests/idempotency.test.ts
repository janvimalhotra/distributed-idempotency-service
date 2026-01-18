import request from "supertest";
import app from "../src/app";

describe("Idempotency Middleware", () => {
  it("replays response for same key", async () => {
    const key = "test-key";
    const first = await request(app)
      .post("/api/pay")
      .set("Idempotency-Key", key)
      .send({ amount: 100 });

    const second = await request(app)
      .post("/api/pay")
      .set("Idempotency-Key", key)
      .send({ amount: 100 });

    expect(second.body.transactionId).toBe(first.body.transactionId);
  });
});