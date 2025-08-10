import dotenv from "dotenv";

dotenv.config();


export const envConstants = {
    port: process.env.PORT,
    cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME,
    cloudinaryApiKey: process.env.CLOUDINARY_API_KEY,
    cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET,
    node_env: process.env.NODE_ENV,
    jwt_secret: process.env.JWT_SECRET,
    user_service_url: process.env.USER_SERVICE_URL
}
