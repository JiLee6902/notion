import { NestFactory } from '@nestjs/core';
import { PaymentProcessorModule } from './payment-processor.module';
import {
  AppLoggerService,
  TraceMiddleware,
  TraceNamespace,
} from '@watch/logger';
import { CustomValidationPipe, RequestContextMiddleware } from '@watch/common';
import { setupCORS } from './config';

const port = process.env.PAYMENT_PROCESSOR_PORT || 3003;
const nodeEnv = process.env.NODE_ENV || 'development';
const serverUrl = process.env.SERVER_URL || `http://localhost:${port}`;
const logger = new AppLoggerService('Bootstrap');

async function bootstrap() {
  const app = await NestFactory.create(PaymentProcessorModule);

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

  // Set up CORS from config
  setupCORS(app);

  // Enable validation with a custom pipe
  app.useGlobalPipes(new CustomValidationPipe());

  await app.listen(port);
}

bootstrap()
  .then(() => {
    logger.log(`Application started successfully on port ${port}`);
    logger.log(`Environment: ${nodeEnv}`);
    logger.log(`Application is ready to handle requests`);
  })
  .catch((err) => {
    logger.error(`Bootstrap error: ${err.message}`, err.stack);
    logger.error(
      `Failed to start application. Check configuration and try again.`,
    );
    process.exit(1); // Exit with error code
  });
