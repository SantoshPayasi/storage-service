import express from "express";

import { asyncHandler } from "../utils/asyncHandler.js";
import { validator } from "../middleware/validate-profile-media-request.middlware.js";
import { commonUploadController } from "../controller/profile-media-upload.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();



router.post("/profile-upload", asyncHandler(authMiddleware), asyncHandler(validator), asyncHandler(commonUploadController))


export default router