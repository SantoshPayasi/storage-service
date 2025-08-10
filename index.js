import { createServer } from "./src/config/server.js";
import dotenv from 'dotenv';
import { envConstants } from "./src/constants.js";
import { logger } from "./src/utils/logger.utils.js";


// Load environment variables
dotenv.config();

const PORT = envConstants.port

async function startServer() {


    const app = await createServer();

    app.listen(PORT, () => {
        logger.info(`🚀 User Service is running on http://:${PORT}`);
    });


}



startServer(); 