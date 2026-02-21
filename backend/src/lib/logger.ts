/**
 * Logger utility for backend
 */

export const logger = {
  info: (source: string, message: string, data?: any) => {
    console.log(
      `[${new Date().toISOString()}] INFO [${source}] ${message}`,
      data ? JSON.stringify(data) : ""
    );
  },

  error: (source: string, message: string, data?: any) => {
    console.error(
      `[${new Date().toISOString()}] ERROR [${source}] ${message}`,
      data ? JSON.stringify(data) : ""
    );
  },

  warn: (source: string, message: string, data?: any) => {
    console.warn(
      `[${new Date().toISOString()}] WARN [${source}] ${message}`,
      data ? JSON.stringify(data) : ""
    );
  },

  debug: (source: string, message: string, data?: any) => {
    if (process.env.NODE_ENV === "development") {
      console.debug(
        `[${new Date().toISOString()}] DEBUG [${source}] ${message}`,
        data ? JSON.stringify(data) : ""
      );
    }
  },
};
