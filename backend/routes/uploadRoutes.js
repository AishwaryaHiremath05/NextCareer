const express = require("express");
const multer = require("multer");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");
const { promisify } = require("util");

const writeFile = promisify(fs.writeFile);

const router = express.Router();

const upload = multer({ storage: multer.memoryStorage() });

router.post("/resume", upload.single("file"), (req, res) => {
  const { file } = req;
  if (!file) {
    res.status(400).json({ message: "Resume file is required" });
    return;
  }

  const isPdf = file.mimetype === "application/pdf" ||
    file.originalname.toLowerCase().endsWith(".pdf");

  if (!isPdf) {
    res.status(400).json({
      message: "Invalid format. Please upload a PDF resume.",
    });
  } else {
    const filename = `${uuidv4()}.pdf`;

    writeFile(`${__dirname}/../public/resume/${filename}`, file.buffer)
      .then(() => {
        res.send({
          message: "File uploaded successfully",
          url: `/host/resume/${filename}`,
        });
      })
      .catch((err) => {
        res.status(400).json({
          message: "Error while uploading",
        });
      });
  }
});

router.post("/profile", upload.single("file"), (req, res) => {
  const { file } = req;
  if (!file) {
    res.status(400).json({ message: "Profile image is required" });
    return;
  }

  const extension = file.originalname.toLowerCase().endsWith(".png")
    ? ".png"
    : file.originalname.toLowerCase().endsWith(".jpg")
      ? ".jpg"
      : null;

  if (!extension) {
    res.status(400).json({
      message: "Invalid format",
    });
  } else {
    const filename = `${uuidv4()}${extension}`;

    writeFile(`${__dirname}/../public/profile/${filename}`, file.buffer)
      .then(() => {
        res.send({
          message: "Profile image uploaded successfully",
          url: `/host/profile/${filename}`,
        });
      })
      .catch((err) => {
        res.status(400).json({
          message: "Error while uploading",
        });
      });
  }
});

module.exports = router;
