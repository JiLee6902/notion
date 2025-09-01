import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
  registerDecorator,
  ValidationOptions,
} from 'class-validator';
import { BadRequestException, DataError } from '@watch/error';
import { Logger } from '@nestjs/common';

// Logger
const CLASS_NAME = 'NumberValidation';
const logger = new Logger(CLASS_NAME);

/**
 * Options for NumberValidator
 */
interface NumberValidatorOptions {
  required?: boolean; // Is the number required?
  requiredMessage?: any; // Custom message for required validation
  min?: number; // Minimum value of the number
  max?: number; // Maximum value of the number
  minMessage?: any; // Custom message for minimum value validation
  maxMessage?: any; // Custom message for maximum value validation
}

/**
 * Custom validator for number validation.
 * This validator allows you to validate:
 * - Required numbers
 * - Optional numbers
 * - Min and max values
 */
@ValidatorConstraint({ name: 'NumberValidator', async: false })
export class NumberValidator implements ValidatorConstraintInterface {
  /**
   * Validate a number with specific options.
   *
   * @param value - The value to be validated.
   * @param args - The validation arguments that include custom options.
   * @returns True if valid, otherwise false.
   */
  validate(value: any, args: ValidationArguments): boolean {
    const options = args.constraints[0] as NumberValidatorOptions;

    // If required but missing
    if (options.required && (value === undefined || value === null)) {
      logger.error(`The field ${args.property} is required.`);
      throw new BadRequestException(options.requiredMessage);
    }

    // If optional and not provided, skip validation
    if (!options.required && (value === null || value === undefined)) {
      return true;
    }

    // If not a number type
    if (typeof value !== 'number' || isNaN(value)) {
      logger.error(`The field ${args.property} must be a valid number.`);
      throw new BadRequestException(DataError.INVALID_NUMBER_OPTIONAL);
    }

    // If min value is defined and not satisfied
    if (options.min !== undefined && value < options.min) {
      logger.error(
        `The field ${args.property} must be at least ${options.min}.`,
      );
      throw new BadRequestException(
        options.minMessage || DataError.INVALID_NUMBER_MIN_VALUE,
      );
    }

    // If max value is defined and exceeded
    if (options.max !== undefined && value > options.max) {
      logger.error(
        `The field ${args.property} must not exceed ${options.max}.`,
      );
      throw new BadRequestException(
        options.maxMessage || DataError.INVALID_NUMBER_MAX_VALUE,
      );
    }

    return true;
  }

  /**
   * Default error message if validation fails.
   *
   * @param args - Validation arguments.
   * @returns The error message string.
   */
  defaultMessage(args: ValidationArguments): string {
    return `Validation failed for ${args.property}`;
  }
}

/**
 * Decorator for Number Validation
 *
 * @param options - Options for number validation (required, min, max).
 * @param validationOptions - Class-validator options.
 */
export function IsNumberCustom(
  options: NumberValidatorOptions,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [options],
      validator: NumberValidator,
    });
  };
}
