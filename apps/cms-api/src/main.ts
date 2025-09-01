import { NestFactory } from '@nestjs/core';
import { CustomValidationPipe, RequestContextMiddleware } from '@watch/common';
import {
  AppLoggerService,
  TraceMiddleware,
  TraceNamespace,
} from '@watch/logger';
import { CmsApiModule } from './cms-api.module';
import { setupCORS, setupSwagger } from './config';
import { json, urlencoded } from 'express';

const port = process.env.CMS_PORT || 3001;
const nodeEnv = process.env.NODE_ENV || 'development';
const serverUrl = process.env.SERVER_URL || `http://localhost:${port}`;
const logger = new AppLoggerService('Bootstrap');

async function bootstrap() {
  const app = await NestFactory.create(CmsApiModule);

  app.use((req, res, next) => {
    // Ensure all requests go through the trace namespace
    return TraceNamespace.run(() => {
      const traceMiddleware = new TraceMiddleware();
      // Use the trace middleware first
      traceMiddleware.use(req, res, () => {
        // Then use the request context middleware within the same context
        const requestContextMiddleware = new RequestContextMiddleware();
        requestContextMiddleware.use(req, res, next);
      });
    });
  });

  // Increase payload limits
  app.use(json({ limit: '50mb' }));
  app.use(urlencoded({ limit: '50mb', extended: true }));

  // Set up CORS from config
  setupCORS(app);

  // Set up Swagger from config
  setupSwagger(app);

  // Enable validation with a custom pipe
  app.useGlobalPipes(new CustomValidationPipe());

  await app.listen(port);
}

bootstrap()
  .then(() => {
    logger.log(`Application started successfully on port ${port}`);
    logger.log(`Environment: ${nodeEnv}`);
    logger.log(`Swagger documentation available at: ${serverUrl}/api/docs`);
    logger.log(`Application is ready to handle requests`);
  })
  .catch((err) => {
    logger.error(`Bootstrap error: ${err.message}`, err.stack);
    logger.error(
      `Failed to start application. Check configuration and try again.`,
    );
    process.exit(1); // Exit with error code
  });
