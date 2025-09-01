import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/**
 * Configures Swagger documentation for the application
 * @param app - The NestJS application instance
 */
export function setupSwagger (app: INestApplication): void {
  const config = new DocumentBuilder().setTitle('WATCH CLIENT API').
    setDescription('The WATCH CLIENT API documentation').
    setVersion('1.0').
    addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        in: 'header',
        name: 'Authorization',
      },
      'access-token',
    ).
    build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);
}
