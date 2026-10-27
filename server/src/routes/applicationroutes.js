import { Router } from "express";
import rateLimit from "express-rate-limit";
import Application from "../models/application.js";

const router = Router();

const applicationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many submissions. Try again later.",
  },
});

router.post("/", applicationLimiter, async (req, res) => {
  const {
    name,
    email,
    phone,
    year,
    linkedinUrl = "",

  } = req.body;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 100 ||
    typeof email !== "string" ||
    typeof phone !== "string"
  ) {
    return res.status(400).json({
      message: "Please provide valid application details",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();


  if (
    normalizedEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
  ) {
    return res.status(400).json({
      message: "Please provide a valid email address",
    });
  }


let normalizedPhone = String(phone ?? "").replace(/[\s-]/g, "");

if (normalizedPhone.startsWith("+91")) {
  normalizedPhone = normalizedPhone.slice(3);
}

if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
  return res.status(400).json({
    message: "Enter a valid 10-digit Indian mobile number",
  });
}

normalizedPhone = `+91${normalizedPhone}`;

  
const yearMap = {
  "1st": 1,
  "2nd": 2,
  "3rd": 3,
  "4th": 4,
};

const parsedYear = yearMap[year];

if (!parsedYear) {
  return res.status(400).json({
    message: "Please provide a valid academic year",
  });
}


 

  if (linkedinUrl !== "" && typeof linkedinUrl !== "string") {
    return res.status(400).json({
      message: "Invalid LinkedIn profile URL",
    });
  }

  let normalizedLinkedIn = "";

  if (linkedinUrl.trim()) {
    try {
      const url = new URL(linkedinUrl.trim());

      if (
        url.protocol !== "https:" ||
        !["linkedin.com", "www.linkedin.com"].includes(
          url.hostname.toLowerCase()
        ) ||
        !url.pathname.startsWith("/in/")
      ) {
        throw new Error("Invalid LinkedIn URL");
      }

      normalizedLinkedIn = url.toString();
    } catch {
      return res.status(400).json({
        message: "Please provide a valid LinkedIn profile URL",
      });
    }
  }

 

  const application = await Application.create({
    name: name.trim(),
    email: normalizedEmail,
    phone: normalizedPhone,
    year: parsedYear,
    linkedinUrl: normalizedLinkedIn,

  });

  return res.status(201).json({
    message: "Application submitted successfully",
    application: {
      id: application._id,
      status: application.status,
    },
  });
});

export default router;