import multer from "multer";
import { uploadMiddleware } from "./file-upload.middleware.js";
import { StatusCode } from "../utils/statuscode.utils.js";
import { ApiError } from "../utils/error.utils.js";
import { logger } from "../utils/logger.utils.js";

const errorMessage = {
    "LIMIT_UNEXPECTED_FILE": (error) => `Unexpected field '${error.field}' or too many files`,
    "LIMIT_FILE_COUNT": (error) => `Too many files for field '${error.field}'`,
    "LIMIT_FILE_SIZE": (error) => `File too large for field '${error.field}'`
}


const MAX_FILE_SIZE_MB = 5;
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png"];


function validateFile(file, fieldName) {
    if (!file) throw new ApiError(`${fieldName} is required`, StatusCode.BadRequest);
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        throw new ApiError(`${fieldName} must be a JPEG or PNG file`, StatusCode.BadRequest);
    }
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        throw new ApiError(`${fieldName} size exceeds ${MAX_FILE_SIZE_MB}MB limit`, StatusCode.BadRequest);
    }
}

export const validator = (request, response, next) => {
    if (!request.is("multipart/form-data")) return next();

    uploadMiddleware.fields([
        { name: "ProfileImage", maxCount: 1 },
        { name: "CoverImage", maxCount: 1 },
    ])(request, response, (error) => {
        if (error) {
            if (error instanceof multer.MulterError) {
                const errormessage = errorMessage[error.code](error);
                if (errormessage) {
                    return next(new ApiError(errormessage, StatusCode.BadRequest));
                }
                return next(new ApiError(error.message, StatusCode.BadRequest));
            }
            return next(new ApiError(error.message, StatusCode.BadRequest));
        }
        if (response) {
            try {
                const files = request.files;
                const profileImage = files?.ProfileImage?.[0];
                const coverImage = files?.CoverImage?.[0];

                profileImage && validateFile(profileImage, "ProfileImage", 1);
                coverImage && validateFile(coverImage, "CoverImage", 1);

                return next();
            } catch (validationErr) {
                return next(validationErr);
            }
        }


    });
}