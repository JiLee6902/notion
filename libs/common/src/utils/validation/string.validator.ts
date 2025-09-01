import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { BadRequestException, Logger } from '@nestjs/common';
import { DataError } from '@watch/error';
import { a } from '@faker-js/faker/dist/airline-BUL6NtOJ';

// Logger
const CLASS_NAME = 'StringValidation';
const logger = new Logger(CLASS_NAME);

/**
 * Options for StringValidator
 */
interface StringValidatorOptions {
  required?: boolean; // Is the string required?
  requiredMessage?: any;
  minLength?: number; // Minimum length of the string
  maxLength?: number; // Maximum length of the string
}

/**
 * Custom validator for string validation.
 * This validator allows you to validate:
 * - Required strings
 * - Optional strings
 * - Min and max length
 */
@ValidatorConstraint({ name: 'StringValidator', async: false })
export class StringValidator implements ValidatorConstraintInterface {
  /**
   * Validate a string with specific options.
   *
   * @param value - The value to be validated.
   * @param args - The validation arguments that include custom options.
   * @returns True if valid, otherwise false.
   */
  validate(value: any, args: ValidationArguments): boolean {
    const options = args.constraints[0] as StringValidatorOptions;

    // Handle required fields
    if (options.required) {
      // Check if value is missing (null, undefined, empty string, or whitespace-only string)
      if (value === null || value === undefined || value === '' || (typeof value === 'string' && value.trim() === '')) {
        logger.error(`The field ${args.property} is required.`);
        throw new BadRequestException(options.requiredMessage);
      }
    } else {
      // For optional fields, skip validation if value is not provided
      if (value === null || value === undefined) {
        return true;
      }
    }

    // At this point, we know the value is either:
    // 1. Required and not null/undefined/empty, or
    // 2. Optional and has a value (not null/undefined)

    // Check minLength (only if value is a string)
    if (typeof value === 'string' && options.minLength !== undefined && value.length < options.minLength) {
      logger.error(
        `The field ${args.property} must be at least ${options.minLength} characters.`,
      );
      throw new BadRequestException(DataError.INVALID_STRING_MIN_LENGTH);
    }

    // Check maxLength (only if value is a string)
    if (typeof value === 'string' && options.maxLength !== undefined && value.length > options.maxLength) {
      logger.error(
        `The field ${args.property} must not exceed ${options.maxLength} characters.`,
      );
      throw new BadRequestException(DataError.INVALID_STRING_MAX_LENGTH);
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
 * Decorator for String Validation
 *
 * @param options - Options for string validation (required, minLength, maxLength).
 * @param validationOptions - Class-validator options.
 */
export function IsStringCustom(
  options: StringValidatorOptions,
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [options],
      validator: StringValidator,
    });
  };
}
