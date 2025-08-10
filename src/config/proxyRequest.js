import axios from 'axios';
import { logger } from '../utils/logger.utils.js';
import { envConstants } from '../constants.js';

// Service configuration
const services = {
    users: envConstants.user_service_url || 'http://localhost:3002',
};


// Create axios instances for each service
const createServiceClient = (baseURL, serviceName) => {
    const client = axios.create({
        baseURL,
        timeout: 10000,
        headers: {
            'Content-Type': 'application/json',
        },
    });

    // Request interceptor
    client.interceptors.request.use(
        (config) => {
            logger.info(`Forwarding request to ${serviceName}: ${config.method?.toUpperCase()} ${config.url}`);
            return config;
        },
        (error) => {
            logger.error(`Request error to ${serviceName}:`, error);
            return Promise.reject(error);
        }
    );

    // Response interceptor
    client.interceptors.response.use(
        (response) => {
            logger.info(`Response from ${serviceName}: ${response.status}`);
            return response;
        },
        (error) => {
            logger.error(`Response error from ${serviceName}:`, {
                status: error.response?.status,
                message: error.message,
                url: error.config?.url,
            });
            return Promise.reject(error);
        }
    );

    return client;
};

// Create service clients
export const serviceClients = {
    users: createServiceClient(services.users, '/api/v1/users'),
};

// Generic proxy function
export const proxyRequest = async (serviceName, method, path, data = null, headers = {}, params = {}) => {
    try {
        const client = serviceClients[serviceName];
        if (!client) {
            const error = new Error(`Service ${serviceName} not configured`);
            error.serviceName = serviceName;
            throw error;
        }

        // Prepare headers with token forwarding
        const requestHeaders = {
            ...headers,
            'X-Gateway-Request': 'true',
            'Content-Type': 'application/json',
            // 'X-Forwarded-For': headers['x-forwarded-for'] || 'gateway',
        };

        // Forward authorization header if present
        if (headers.authorization) {
            requestHeaders.authorization = headers.authorization;
        }


        // Forward token source header if present
        if (headers['x-token-source']) {
            requestHeaders['x-token-source'] = headers['x-token-source'];
        }

        const config = {
            method,
            url: path,
            headers: requestHeaders,
        };

        if (data) {
            config.data = data;
        }

        if (params && Object.keys(params).length > 0) {
            config.params = params;
        }

        const response = await client(config);
        return response;
    } catch (error) {
        // Handle different types of errors
        if (error.code === 'ECONNREFUSED') {
            const serviceError = new Error(`Service ${serviceName} is unavailable`);
            serviceError.code = 'ECONNREFUSED';
            serviceError.serviceName = serviceName;
            throw serviceError;
        }

        if (error.response) {
            // Forward the error response from the service
            const serviceError = new Error(error.response.data?.message || error.message);
            serviceError.status = error.response.status;
            serviceError.data = error.response.data;
            serviceError.serviceName = serviceName;
            return serviceError;
        }

        const genericError = new Error(`Failed to communicate with ${serviceName} service`);
        genericError.serviceName = serviceName;
        return genericError;
    }
};

