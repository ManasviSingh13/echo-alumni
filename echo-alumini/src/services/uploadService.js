const multer = require("multer");
const multerS3 = require("multer-s3");
const { v4: uuidv4 } = require("uuid");
const { s3 } = require("../config/s3");

const getStorage = () => {
  if (!process.env.AWS_S3_BUCKET) {
    return multer.memoryStorage();
  }
  return multerS3({
    s3,
    bucket: process.env.AWS_S3_BUCKET,
    contentType: multerS3.AUTO_CONTENT_TYPE,
    key: (_req, file, cb) => {
      cb(null, `uploads/${uuidv4()}-${Date.now()}-${file.originalname}`);
    },
  });
};

const upload = multer({ storage: getStorage() });

module.exports = { upload };
