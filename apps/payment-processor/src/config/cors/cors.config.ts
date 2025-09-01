import { INestApplication } from '@nestjs/common';

/**
 * Configures CORS for the application
 * @param app - The NestJS application instance
 */
export function setupCORS(app: INestApplication): void {
  app.enableCors({
    origin: true, // Allow all origins (can be configured to specific domains)
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true,
  });
}
