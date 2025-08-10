
import { ApiError } from "../utils/error.utils.js";
import { StatusCode } from "../utils/statuscode.utils.js";
import { logger } from "../utils/logger.utils.js";
import { extractTokenFromHeaders, verifyJWT } from "../utils/token.utils.js";
import { UserServiceClient } from "../service/user_service_client.js";


/**
 * Authentication middleware to verify user tokens and set user data
 * @param {Object} request - Express request object
 * @param {Object} response - Express response object
 * @param {Function} next - Express next function
 */
export const authMiddleware = async (request, response, next) => {

    const decodedCookie = extractTokenFromHeaders(request);


    if (!decodedCookie.success) {
        return next(new ApiError(decodedCookie.message, StatusCode.Unauthorized));
    }


    const token = decodedCookie.token;

    if (!token) {

        return next(new ApiError("User is not authenticated", StatusCode.Unauthorized));
    }

    // Verify the token
    const decodedToken = await verifyJWT(token, process.env.JWT_SECRET);

    logger.info("Decoded token", { decodedToken: decodedToken });

    if (!decodedToken.success) {
        return next(new ApiError(decodedToken.message, StatusCode.Unauthorized));
    }


    // Check if user exists in database
    const userResult = await UserServiceClient.checkUserExists(decodedToken.data.identity, "_id", true);

    if (userResult.success === false) {
        return next(new ApiError(userResult.message, StatusCode.Unauthorized));
    }

    // Set user data in request object
    request.user = decodedToken.data;

    next();

};



