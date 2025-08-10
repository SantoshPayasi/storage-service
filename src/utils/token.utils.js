import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { logger } from './logger.utils.js';



export const generateToken = (length = 32) => {
    return crypto.randomBytes(length).toString('hex');
};


export const generateRandomString = (length = 16) => {
    return crypto.randomBytes(length).toString('base64url');
};



const jwtErrorMap = {
    'JsonWebTokenError': 'Invalid token',
    'TokenExpiredError': 'Token expired',
    'NotBeforeError': 'Token not yet valid',
    'SyntaxError': 'Invalid token',
    'TypeError': 'Invalid token',
    'RangeError': 'Invalid token'
}
export const verifyJWT = (token, secret, options = {}) => {

    try {
        const decoded = jwt.verify(token, secret);
        return { success: true, data: decoded };
    } catch (error) {
        const message = jwtErrorMap[error.name] || error.message;
        if (message) return { success: false, message };
        return { success: false, message: error.message };
    }

};


export const decodeJWT = (token) => {
    return jwt.decode(token);
};


export const generatePasswordResetToken = () => {
    return generateToken(32);
};


export const generateEmailVerificationToken = () => {
    return generateToken(32);
};


export const generateRefreshToken = (userId, secret) => {
    return generateJWT(
        { userId, type: 'refresh' },
        secret,
        { expiresIn: '7d' }
    );
};


export const generateAccessToken = (user, secret) => {
    return generateJWT(
        {
            userId: user._id,
            email: user.email,
            role: user.role,
            type: 'access',
        },
        secret,
        { expiresIn: '24h' }
    );
};


export const isTokenExpired = (token) => {
    try {
        const decoded = jwt.decode(token);
        if (!decoded || !decoded.exp) return true;

        const currentTime = Math.floor(Date.now() / 1000);
        return decoded.exp < currentTime;
    } catch (error) {
        return true;
    }
};


export const getTokenExpiration = (token) => {
    try {
        const decoded = jwt.decode(token);
        if (!decoded || !decoded.exp) return null;

        return new Date(decoded.exp * 1000);
    } catch (error) {
        return null;
    }
};


export const extractTokenFromHeaders = (request) => {

    const authHeader = request.headers['x-user-token'] || request.headers.authorization;
    if (!authHeader) return { success: false, message: 'No token provided' };

    const token = authHeader.includes('Bearer') ? authHeader.split(' ')[1] : authHeader;
    logger.info("AUthorization token extracted from headers", { token: token });


    return { success: true, token: token };
};