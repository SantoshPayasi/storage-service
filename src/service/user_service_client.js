import { proxyRequest } from "../config/proxyRequest.js";
import { logger } from "../utils/logger.utils.js";
import { ServiceResponse } from "../utils/response.utils.js";

export class UserServiceClient {
    static checkUserExists = async (identity, type) => {

        // Forward to user service
        let response = await proxyRequest('users', 'GET', '/api/v1/users/check-exists', null, {}, {
            identity,
            type
        });

        response = response?.data

        return ServiceResponse(response.success, response.statusCode, response.message, response.data);
    }
}
