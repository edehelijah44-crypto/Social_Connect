import { Router, type IRouter } from "express";
import { db, usersTable, profilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const DEMO_USER = {
  id: "1",
  email: "demo@odipublisher.com",
  name: "ODI BEST ETT",
  avatar: null,
  createdAt: new Date().toISOString(),
};

router.get("/me", async (req, res) => {
  try {
    const session = (req as any).session;
    if (session?.userId) {
      const user = await db.select().from(usersTable).where(eq(usersTable.id, session.userId)).limit(1);
      if (user.length > 0) {
        const u = user[0];
        return res.json({
          id: String(u.id),
          email: u.email || "",
          name: u.name,
          avatar: u.avatar,
          createdAt: u.createdAt.toISOString(),
        });
      }
    }
    const demoMode = req.headers["x-demo-mode"] === "true";
    if (demoMode) {
      return res.json(DEMO_USER);
    }
    return res.status(401).json({ error: "Unauthorized", message: "Not authenticated" });
  } catch (err) {
    req.log.error({ err }, "Error getting user");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
