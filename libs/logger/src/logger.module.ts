import {
  DynamicModule,
  Global,
  MiddlewareConsumer,
  Module,
  NestModule,
  Scope,
} from '@nestjs/common';
import { AppLoggerService } from './logger.service';
import { TraceMiddleware } from './trace.middleware';

/**
 * Global Logger Module
 * Provides:
 * - AppLoggerService - Winston-based logger with trace ID support
 * - TraceMiddleware - Middleware for handling trace IDs
 */
@Global()
@Module({
  providers: [
    {
      provide: AppLoggerService,
      useFactory: () => {
        return new AppLoggerService('App');
      },
      scope: Scope.TRANSIENT, // This ensures each service gets its own instance
    },
  ],
  exports: [AppLoggerService],
})
export class LoggerModule implements NestModule {
  /**
   * Configure middleware to apply trace ID handling
   * @param consumer Middleware consumer
   */
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(TraceMiddleware).forRoutes('*');
  }

  /**
   * Register the module with custom options
   * @param options Options for logger
   */
  static forRoot(): DynamicModule {
    return {
      module: LoggerModule,
      providers: [
        {
          provide: AppLoggerService,
          useFactory: () => {
            return new AppLoggerService('App');
          },
          scope: Scope.TRANSIENT, // This ensures each service gets its own instance
        },
      ],
      exports: [AppLoggerService],
    };
  }

  /**
   * Register the module for a specific context
   * @param context Context name (typically service or module name)
   */
  static forContext(context: string): DynamicModule {
    return {
      module: LoggerModule,
      providers: [
        {
          provide: AppLoggerService,
          useFactory: () => {
            return new AppLoggerService(context);
          },
          scope: Scope.TRANSIENT, // This ensures each service gets its own instance
        },
      ],
      exports: [AppLoggerService],
    };
  }
}
