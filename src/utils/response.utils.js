export function responseHandler(response, statusCode, message, data) {
    return response.status(statusCode).json({
        success: true,
        message,
        data
    })
}

export function ServiceResponse(success, statusCode, message, data) {
    return {
        success,
        statusCode,
        message,
        data
    }
}