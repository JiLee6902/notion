import { NestFactory } from '@nestjs/core';
import { TrackingProcessorModule } from './tracking-processor.module';

async function bootstrap() {
  const app = await NestFactory.create(TrackingProcessorModule);
  const port = process.env.TRACKING_PROCESSOR_PORT || 3004;
  await app.listen(port);
}
bootstrap();
