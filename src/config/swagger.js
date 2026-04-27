const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');
const { env } = require('./env');

const swaggerDefinition = {
  openapi: '3.0.3',
  info: {
    title: 'Content Broadcasting API',
    version: '1.0.0',
    description: 'Backend for teacher content upload, principal approval, and public live broadcasting.',
  },
  servers: [{ url: `http://localhost:${env.port}` }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
};

const options = {
  swaggerDefinition,
  apis: [path.join(__dirname, '../routes/*.js')],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = { swaggerSpec };
