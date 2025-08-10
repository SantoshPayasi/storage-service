import { v2 as cloudinary } from "cloudinary";
import streamifier from "streamifier";
import { envConstants } from "../constants.js";
import { logger } from "../utils/logger.utils.js";

// Cloudinary config
cloudinary.config({
    cloud_name: envConstants.cloudinaryCloudName,
    api_key: envConstants.cloudinaryApiKey,
    api_secret: envConstants.cloudinaryApiSecret,
    secure: true,
});

/**
 * Uploads buffer files to Cloudinary using streams.
 * @param {Array} files - Multer files from memory storage
 * @param {string} folderName - Optional Cloudinary folder name
 * @returns {Promise<Array<string>>} - Array of Cloudinary URLs
 */

export const GetImageUrlFromCloudinary = async (files, folderName = "", publicid) => {
    if (!files || files.length === 0) {
        logger.error("No files provided");
        return [];
    }


    const uploadPromises = files.map((file) => {
        return new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    resource_type: "image",
                    folder: folderName || undefined,
                    public_id: publicid || undefined,
                    // Use folder only if provided
                },
                (error, result) => {
                    if (error) {
                        logger.error("Upload error:", error);
                        reject(error);
                    } else {
                        resolve(result.secure_url);
                    }
                }
            );

            streamifier.createReadStream(file.buffer).pipe(stream);
        });
    });

    return await Promise.all(uploadPromises);
};
