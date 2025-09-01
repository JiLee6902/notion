import { ValidationError, ValidationPipe } from '@nestjs/common';
import { BadRequestException, DataError } from '@watch/error';

/**
 * Custom validation pipe that formats validation errors according to the desired format.
 */
export class CustomValidationPipe extends ValidationPipe {
  constructor() {
    super({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
      transformOptions: {
        enableImplicitConversion: true,
        excludeExtraneousValues: false,
      },
      exceptionFactory: (errors: ValidationError[]) => {
        // Get the first validation error message
        const message = this.getErrorMessage(errors);

        // Return a BadRequestException with the DataError.VALIDATION_ERROR
        // and the validation error message as the error_message_en
        const validationError = {
          ...DataError.VALIDATION_ERROR,
          error_message_en: message,
        };

        return new BadRequestException(validationError);
      },
    });
  }

  /**
   * Get the first validation error message from the validation errors.
   *
   * @param errors - The validation errors.
   * @returns The first validation error message.
   */
  private getErrorMessage(errors: ValidationError[]): string {
    if (!errors || errors.length === 0) {
      return DataError.VALIDATION_ERROR.error_message_en;
    }

    const error = errors[0];

    // If the error has constraints, return the first constraint message
    if (error.constraints) {
      const constraintKey = Object.keys(error.constraints)[0];
      return error.constraints[constraintKey];
    }

    // If the error has children, recursively get the error message from the children
    if (error.children && error.children.length > 0) {
      return this.getErrorMessage(error.children);
    }

    return DataError.VALIDATION_ERROR.error_message_en;
  }
}
