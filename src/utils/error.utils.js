
export class ApiError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.message = message;
    }
}



export const globalErrorHandler = (error, request, response, next) => {

    if (error instanceof ApiError) {
        return response.status(error.statusCode).json({
            success: false,
            message: error.message
        })
    } else {
        return response.status(500).json({
            success: false,
            message: error.message
        })
    }
}