const env = require('./env');

// In production only the KalaSetu website may call the API from a browser.
// In development any origin works, so any local port or device can be used.
const corsOptions = {
  origin: env.nodeEnv === 'production' ? env.clientOrigins : true,
};

module.exports = corsOptions;
