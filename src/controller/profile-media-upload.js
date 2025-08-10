import { GetImageUrlFromCloudinary } from "../config/storage.config.js";
import { FileUploadPaths } from "../utils/file-upload-path.js";
import { logger } from "../utils/logger.utils.js";
import { responseHandler } from "../utils/response.utils.js";
import { StatusCode } from "../utils/statuscode.utils.js";

export async function commonUploadController(request, response, next) {
    const promises = [];

    const profileImagePublicId = `user_${request.user.identity}_profile`;
    const coverImagePublicId = `user_${request.user.identity}_cover`;

    const profileFile = request?.files?.ProfileImage?.[0];
    const coverFile = request?.files?.CoverImage?.[0];



    if (!profileFile && !coverFile) {
        return responseHandler(response, StatusCode.BadRequest, "No file provided", null)
    }

    const ProfileImageTitle = "Profile Url";
    const CoverImageTitle = "Cover Url";

    if (profileFile) {
        promises.push(GetImageUrlFromCloudinary([profileFile], FileUploadPaths.profilePhotoPath(request.user.identity), profileImagePublicId));
    }

    if (coverFile) {
        promises.push(GetImageUrlFromCloudinary([coverFile], FileUploadPaths.profilecoverPhotoPath(request.user.identity), coverImagePublicId));
    }


    const results = await Promise.allSettled(promises);

    const imageUrls = results.map((result) => {
        if (result.status === "fulfilled") {
            return {
                title: result.value[0].includes(profileImagePublicId) ? ProfileImageTitle : CoverImageTitle,
                url: result.value[0]
            }
        }
    })


    return responseHandler(response, StatusCode.Success, "Media file is working", imageUrls)
}