
import { Router } from "express";
import mongoose from "mongoose";

import requireAdmin from "../middleware/auth.js";
import Application from "../models/application.js";
import Member from "../models/member.js";

const router = Router();

router.use(requireAdmin);

const normalizeIndianPhone = (phone) => {
  let normalizedPhone = String(phone ?? "").replace(/[\s-]/g, "");

  if (normalizedPhone.startsWith("+91")) {
    normalizedPhone = normalizedPhone.slice(3);
  }

  if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    return null;
  }

  return `+91${normalizedPhone}`;
};

const parseYear = (year) => {
  const yearMap = {
    "1st": 1,
    "2nd": 2,
    "3rd": 3,
    "4th": 4,
  };

  if (typeof year === "string" && yearMap[year]) {
    return yearMap[year];
  }

  const parsedYear = Number(year);

  if (
    Number.isInteger(parsedYear) &&
    parsedYear >= 1 &&
    parsedYear <= 4
  ) {
    return parsedYear;
  }

  return null;
};

const normalizeLinkedIn = (linkedinUrl) => {
  if (typeof linkedinUrl !== "string") {
    return null;
  }

  if (!linkedinUrl.trim()) {
    return "";
  }

  try {
    const url = new URL(linkedinUrl.trim());

    if (
      url.protocol !== "https:" ||
      !["linkedin.com", "www.linkedin.com"].includes(
        url.hostname.toLowerCase()
      ) ||
      !url.pathname.startsWith("/in/")
    ) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
};
router.get("/applications/export", async (req, res, next) => {
  try {
    const applications = await Application.find({})
      .sort({ createdAt: -1 })
      .lean();

    const headers = [
      ...new Set(
        applications.flatMap((application) =>
          Object.keys(application).filter(
            (key) => key !== "__v"
          )
        )
      ),
    ];

    const escapeCsv = (value) => {
      if (value === null || value === undefined) {
        return '""';
      }

      let text = Array.isArray(value) || typeof value === "object"
        ? JSON.stringify(value)
        : String(value);

      // Prevent spreadsheet formula injection from applicant input.
      if (/^[\s]*[=+\-@]/.test(text)) {
        text = `'${text}`;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = applications.map((application) =>
      headers
        .map((header) => escapeCsv(application[header]))
        .join(",")
    );

    const csv = [
      headers.map(escapeCsv).join(","),
      ...rows,
    ].join("\r\n");

    const date = new Date().toISOString().slice(0, 10);

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="zero-applications-${date}.csv"`
    );

    return res.send("\uFEFF" + csv);
  } catch (error) {
    next(error);
  }
});

router.get("/applications", async (req, res, next) => {
  try {
    const allowedStatuses = [
      "submitted",
      "under_review",
      "interview",
      "accepted",
      "rejected",
      "waitlisted",
    ];

    const status = req.query.status;
    const filter = {};

    if (status) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: "Invalid application status",
        });
      }

      filter.status = status;
    }

    const applications = await Application.find(filter)
      .sort({ createdAt: -1 })
      .limit(100);

    return res.json({ applications });
  } catch (error) {
    next(error);
  }
});

router.patch("/applications/:id/status", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, decisionNotes = "" } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid application ID",
      });
    }

    const allowedStatuses = [
      "submitted",
      "under_review",
      "interview",
      "rejected",
      "waitlisted",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message:
          "Invalid status. Use the acceptance endpoint to accept an applicant.",
      });
    }

    if (
      typeof decisionNotes !== "string" ||
      decisionNotes.length > 2000
    ) {
      return res.status(400).json({
        message: "Decision notes must be at most 2000 characters",
      });
    }

    const application = await Application.findById(id);

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    if (application.status === "accepted") {
      return res.status(409).json({
        message:
          "An accepted application cannot be changed through this endpoint",
      });
    }

    application.status = status;
    application.decisionNotes = decisionNotes.trim();
    application.reviewedBy = req.admin._id;
    application.reviewedAt = new Date();

    await application.save();

    return res.json({
      message: "Application status updated",
      application,
    });
  } catch (error) {
    next(error);
  }
});

router.post("/applications/:id/accept", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid application ID",
      });
    }

    const application = await Application.findById(id);

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    if (application.status === "accepted") {
      return res.status(409).json({
        message: "This application has already been accepted",
      });
    }

    const normalizedPhone = normalizeIndianPhone(application.phone);

    if (!normalizedPhone) {
      return res.status(400).json({
        message: "Applicant has an invalid Indian mobile number",
      });
    }

    const existingMember = await Member.findOne({
      $or: [
        { email: application.email },
        { phone: normalizedPhone },
      ],
    });

    if (existingMember) {
      return res.status(409).json({
        message: "A member already exists with this email or phone",
      });
    }

    const memberYear = parseYear(application.year);

    if (!memberYear) {
      return res.status(400).json({
        message: "Applicant has an invalid academic year",
      });
    }

    const member = await Member.create({
      name: application.name,
      email: application.email,
      phone: normalizedPhone,
      year: memberYear,
      linkedinUrl: application.linkedinUrl || "",
      role: "Member",
    });

    application.status = "accepted";
    application.reviewedBy = req.admin._id;
    application.reviewedAt = new Date();

    await application.save();

    return res.status(201).json({
      message: "Applicant accepted and member created",
      member: {
        id: member._id,
        name: member.name,
        email: member.email,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get("/members", async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.active === "true") {
      filter.isActive = true;
    } else if (req.query.active === "false") {
      filter.isActive = false;
    }

    const members = await Member.find(filter).sort({ name: 1 });

    return res.json({ members });
  } catch (error) {
    next(error);
  }
});

router.post("/members", async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      year,
      role = "Member",
      linkedinUrl = "",
    } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > 100 ||
      typeof email !== "string" ||
      typeof phone !== "string" ||
      typeof role !== "string" ||
      !role.trim() ||
      role.trim().length > 100 ||
      typeof linkedinUrl !== "string"
    ) {
      return res.status(400).json({
        message: "Please provide valid member details",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Invalid email address",
      });
    }

    const normalizedPhone = normalizeIndianPhone(phone);

    if (!normalizedPhone) {
      return res.status(400).json({
        message: "Enter a valid 10-digit Indian mobile number",
      });
    }

    const parsedYear = parseYear(year);

    if (!parsedYear) {
      return res.status(400).json({
        message: "Invalid academic year",
      });
    }

    const normalizedLinkedIn = normalizeLinkedIn(linkedinUrl);

    if (normalizedLinkedIn === null) {
      return res.status(400).json({
        message: "Invalid LinkedIn profile URL",
      });
    }

    const member = await Member.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      year: parsedYear,
      role: role.trim(),
      linkedinUrl: normalizedLinkedIn,
    });

    return res.status(201).json({
      message: "Member created",
      member,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A member already exists with this email or phone",
      });
    }

    next(error);
  }
});

router.patch("/members/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid member ID",
      });
    }

    const allowedFields = [
      "name",
      "email",
      "phone",
      "year",
      "role",
      "linkedinUrl",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.hasOwn(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No editable fields provided",
      });
    }

    if (updates.email !== undefined) {
      if (typeof updates.email !== "string") {
        return res.status(400).json({
          message: "Invalid email",
        });
      }

      updates.email = updates.email.trim().toLowerCase();

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.email)) {
        return res.status(400).json({
          message: "Invalid email",
        });
      }
    }

    if (updates.phone !== undefined) {
      const normalizedPhone = normalizeIndianPhone(updates.phone);

      if (!normalizedPhone) {
        return res.status(400).json({
          message: "Enter a valid 10-digit Indian mobile number",
        });
      }

      updates.phone = normalizedPhone;
    }

    if (updates.name !== undefined) {
      if (
        typeof updates.name !== "string" ||
        !updates.name.trim() ||
        updates.name.trim().length > 100
      ) {
        return res.status(400).json({
          message: "Invalid name",
        });
      }

      updates.name = updates.name.trim();
    }

    if (updates.role !== undefined) {
      if (
        typeof updates.role !== "string" ||
        !updates.role.trim() ||
        updates.role.trim().length > 100
      ) {
        return res.status(400).json({
          message: "Invalid role",
        });
      }

      updates.role = updates.role.trim();
    }

    if (updates.year !== undefined) {
      const parsedYear = parseYear(updates.year);

      if (!parsedYear) {
        return res.status(400).json({
          message: "Invalid academic year",
        });
      }

      updates.year = parsedYear;
    }

    if (
      updates.isActive !== undefined &&
      typeof updates.isActive !== "boolean"
    ) {
      return res.status(400).json({
        message: "Invalid active status",
      });
    }

    if (updates.linkedinUrl !== undefined) {
      if (typeof updates.linkedinUrl !== "string") {
        return res.status(400).json({
          message: "Invalid LinkedIn URL",
        });
      }

      const normalizedLinkedIn = normalizeLinkedIn(updates.linkedinUrl);

      if (normalizedLinkedIn === null) {
        return res.status(400).json({
          message: "Invalid LinkedIn URL",
        });
      }

      updates.linkedinUrl = normalizedLinkedIn;
    }

    const member = await Member.findById(id);

    if (!member) {
      return res.status(404).json({
        message: "Member not found",
      });
    }

    Object.assign(member, updates);
    await member.save();

    return res.json({
      message: "Member updated",
      member,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A member already exists with this email or phone",
      });
    }

    next(error);
  }
});

export default router;
