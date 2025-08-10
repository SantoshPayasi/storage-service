import express from 'express';
import { globalErrorHandler } from '../utils/error.utils.js';
import uploadrouter from "../routes/upload.route.js";
import { StatusCode } from '../utils/statuscode.utils.js';
import helmet from "helmet"

export const createServer = async () => {
    const app = express();

    // Security middleware
    app.use(helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'"],
                scriptSrc: ["'self'"],
                imgSrc: ["'self'", "data:", "https:"],
            },
        },
        crossOriginEmbedderPolicy: false,
    }));




    // // Body parsing middleware
    app.use(express.json({ limit: '10mb' }));
    app.use(express.urlencoded({ extended: true, limit: '10mb' }));



    app.use("/api/v1/storage", uploadrouter);


    //route not found handler 
    app.use((request, response, next) => {
        return response.status(StatusCode.NotFound).json({
            success: false,
            message: "Route not found"
        })
    })

    // // Error handling middleware (must be last)
    app.use(globalErrorHandler);

    return app;
}; 