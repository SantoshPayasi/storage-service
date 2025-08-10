import { envConstants } from "../constants.js";

export class logger {
    static log(...args) {
        if (envConstants.node_env == "development") {
            console.log(...args);
        }
    }

    static error(...args) {
        if (envConstants.node_env == "development") {
            console.error(...args);
        }
    }

    static info(...args) {
        if (envConstants.node_env == "development") {
            console.info(...args);
        }
    }
}