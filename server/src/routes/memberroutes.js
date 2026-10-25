
import { Router } from "express";
import Member from "../models/member.js";

const router = Router();

const roleOrder = {
  Founder: 1,
  "Competitive Programming Core": 2,
  Member: 3,
};

router.get("/", async (req, res, next) => {
  try {
    const members = await Member.find({ isActive: true })
      .select("name role year linkedinUrl")
      .lean();

    members.sort((a, b) => {
      const roleA = roleOrder[a.role] ?? 99;
      const roleB = roleOrder[b.role] ?? 99;

      if (roleA !== roleB) {
        return roleA - roleB;
      }

      const yearA = Number(a.year) || 0;
      const yearB = Number(b.year) || 0;

      if (yearA !== yearB) {
        return yearB - yearA;
      }

      return a.name.localeCompare(b.name);
    });

    res.json({ members });
  } catch (error) {
    next(error);
  }
});

export default router;
