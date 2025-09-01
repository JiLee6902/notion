import { NestFactory } from '@nestjs/core';
import { setupCORS, setupSwagger } from './config';
import { CustomValidationPipe } from '@watch/common';
import {
  AppLoggerService,
  TraceMiddleware,
  TraceNamespace,
} from '@watch/logger';
import { BackgroundWorkerModule } from './background-worker.module';

const port = process.env.BACKGROUND_WORKER_PORT || 3002;
const nodeEnv = process.env.NODE_ENV || 'development';
const serverUrl = process.env.SERVER_URL || `http://localhost:${port}`;
const logger = new AppLoggerService('Bootstrap');

async function bootstrap () {
  const app = await NestFactory.create(BackgroundWorkerModule);

  app.use((req, res, next) => {
    // Ensure all requests go through the trace namespace
    return TraceNamespace.run(() => {
      const middleware = new TraceMiddleware();
      return middleware.use(req, res, next);
    });
  });

  // Set up CORS from config
  setupCORS(app);

  // Set up Swagger from config
  setupSwagger(app);

  // Enable validation with a custom pipe
  app.useGlobalPipes(new CustomValidationPipe());

  // app.use(new RequestContextMiddleware().use);

  await app.listen(port);
}

bootstrap().then(() => {
  logger.log(`Application started successfully on port ${port}`);
  logger.log(`Environment: ${nodeEnv}`);
  logger.log(`Swagger documentation available at: ${serverUrl}/api/docs`);
  logger.log(`Application is ready to handle requests`);
}).catch((err) => {
  logger.error(`Bootstrap error: ${err.message}`, err.stack);
  logger.error(
    `Failed to start application. Check configuration and try again.`,
  );
  process.exit(1); // Exit with error code
});
