import {
  DynamicModule,
  Global,
  MiddlewareConsumer,
  Module,
  NestModule,
  Scope,
} from '@nestjs/common';
import { AppLoggerService, TraceMiddleware } from '@watch/logger';
import { ErrorHandlerService } from './error-handler.service';

/**
 * Global Error Module
 * Provides:
 * - ErrorHandlerService - Service for handling errors consistently across the application
 * - AppLoggerService - Winston-based logger with trace ID support
 * - TraceMiddleware - Middleware for handling trace IDs
 */
@Global()
@Module({
  providers: [
    {
      provide: AppLoggerService,
      useFactory: () => new AppLoggerService('App'),
      scope: Scope.TRANSIENT, // This ensures each service gets its own instance
    },
    ErrorHandlerService,
  ],
  exports: [AppLoggerService, ErrorHandlerService],
})
export class ErrorModule implements NestModule {
  /**
   * Configure middleware to apply trace ID handling
   * @param consumer Middleware consumer
   */
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(TraceMiddleware).forRoutes('*');
  }

  /**
   * Register the module globally
   * @returns Dynamic module configuration
   */
  static forRoot(): DynamicModule {
    return {
      module: ErrorModule,
      global: true,
    };
  }

  /**
   * Register the module for a specific context
   * @param context - Context name (typically service or module name)
   * @returns Dynamic module configuration with context-specific logger
   */
  static forContext(context: string): DynamicModule {
    return {
      module: ErrorModule,
      providers: [
        {
          provide: AppLoggerService,
          useFactory: () => new AppLoggerService(context),
          scope: Scope.TRANSIENT, // This ensures each service gets its own instance
        },
        ErrorHandlerService,
      ],
      exports: [AppLoggerService, ErrorHandlerService],
    };
  }
}
