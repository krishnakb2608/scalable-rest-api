const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Scalable REST API',
            version: '1.0.0',
            description: 'JWT Auth + RBAC + CRUD API',
        },
        servers: [
            { url: 'http://localhost:5000', description: 'Development server' },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
            schemas: {
                RegisterInput: {
                    type: 'object',
                    required: ['name', 'email', 'password'],
                    properties: {
                        name: { type: 'string', example: 'John Doe' },
                        email: { type: 'string', example: 'john@example.com' },
                        password: { type: 'string', example: 'Password1' },
                    },
                },
                LoginInput: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: { type: 'string', example: 'john@example.com' },
                        password: { type: 'string', example: 'Password1' },
                    },
                },
                TaskInput: {
                    type: 'object',
                    required: ['title'],
                    properties: {
                        title: { type: 'string', example: 'Build the API' },
                        description: { type: 'string', example: 'REST API with JWT' },
                        status: {
                            type: 'string',
                            enum: ['pending', 'in_progress', 'completed'],
                            example: 'pending',
                        },
                        priority: {
                            type: 'string',
                            enum: ['low', 'medium', 'high'],
                            example: 'medium',
                        },
                    },
                },
            },
        },
        security: [{ bearerAuth: [] }],
    },
    apis: ['./src/routes/v1/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;