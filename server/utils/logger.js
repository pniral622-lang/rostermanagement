// Simple logger utility for authentication events
const eventLogger = {
    info: (message, data = {}) => {
        console.log(`[${new Date().toISOString()}] INFO: ${message}`, data);
    },
    warn: (message, data = {}) => {
        console.warn(`[${new Date().toISOString()}] WARN: ${message}`, data);
    },
    error: (message, data = {}) => {
        console.error(`[${new Date().toISOString()}] ERROR: ${message}`, data);
    }
};

export { eventLogger };
export default eventLogger;
