import multer, { diskStorage } from "multer";
import { mkdirSync } from "fs";
import { join } from "path";

const fileFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];

  if (!allowed.includes(file.mimetype)) {
    return cb(new Error("invalid file type"), false);
  }
  cb(null, true);
};

const createStorage = (folderName) =>
  diskStorage({
    destination: (req, file, cb) => {
      const dest = join("uploads", folderName);
      mkdirSync(dest, { recursive: true });
      cb(null, dest);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, `${uniqueSuffix}-${file.fieldname}-${file.originalname}`);
    },
  });

export const userUpload = multer({
  storage: createStorage("users"),
  fileFilter,
});

export const restaurantUpload = multer({
  storage: createStorage("restaurants"),
  fileFilter,
});

export const productUpload = multer({
  storage: createStorage("products"),
  fileFilter,
});

export const uploadProfilePicture = multer({
  storage: createStorage("profiles"),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    cb(null, true);
  },
});