require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');

const { connectDB } = require('./src/config/database');
const swaggerSpec = require('./src/config/swagger');
const v1Routes = require('./src/routes/v1');
const errorHandler = require('./src/middleware/errorHandler');

require('./src/models');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:5173'],
    credentials: true,
}));

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { success: false, message: 'Too many requests. Please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api', limiter);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'Scalable REST API Docs',
}));

app.get('/health', (req, res) => {
    res.json({ success: true, message: 'Server is healthy 🟢', env: process.env.NODE_ENV });
});

app.use('/api/v1', v1Routes);

app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.method} ${req.originalUrl} not found.` });
});

app.use(errorHandler);

const startServer = async () => {
    await connectDB();
    app.listen(PORT, () => {
        console.log(`\n🚀 Server running on http://localhost:${PORT}`);
        console.log(`📄 Swagger Docs: http://localhost:${PORT}/api-docs`);
        console.log(`❤️  Health:      http://localhost:${PORT}/health\n`);
    });
};

startServer();

module.exports = app;