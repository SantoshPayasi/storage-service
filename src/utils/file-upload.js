import { GetImageUrlFromCloudinary } from "../libs/cloudinary/cloudinaryUploader.js";
import { FileUploadErrorCodes } from "./errorcode.utils.js";
import { FileUploadPaths } from "./file-uplaod-path.utils.js";
import Logger from "./logger.js";
import { ServiceErrorResponse, ServiceResponse } from "./responseUtils.js";
import { StatuCode as StatusCode } from "./statusCode.utils.js";

export class FileUploadUtility {
    static async communityFileUpload(files, publicId) {
        const updateData = {};

        try {
            // Handle profile photo upload (single file)
            if (files?.communityProfileImage?.length > 0) {
                const result = await GetImageUrlFromCloudinary(
                    [files.communityProfileImage[0]],
                    FileUploadPaths.Community.profilePhoto,
                    publicId
                );
                updateData.profilePhoto = Array.isArray(result) ? result[0] : result;
            }

            // Handle cover photos upload (multiple files)
            if (files?.communityCoverImages?.length > 0) {
                const result = await GetImageUrlFromCloudinary(
                    files.communityCoverImages,
                    FileUploadPaths.Community.coverPhoto,
                    publicId
                );
                updateData.coverPhoto = Array.isArray(result) ? result : [result];
            } else {
                updateData.coverPhoto = []; // Ensure it's always an array
            }

            Logger.log("File upload update data:", updateData);

            return ServiceResponse(true, StatusCode.OK, "File upload successful", updateData);
        } catch (error) {
            Logger.error("Error in file upload handling:", error);
            return ServiceErrorResponse("Error in file upload handling", StatusCode.INTERNAL_SERVER_ERROR, FileUploadErrorCodes.UNABLE_TO_UPLOAD, null);
        }
    }
}