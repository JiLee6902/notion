import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
  registerDecorator,
  ValidationOptions,
} from 'class-validator';
import { BadRequestException, DataError } from '@watch/error';
import { Logger } from '@nestjs/common';

// Constants
const EMPTY_STRING = '';
const EMAIL_REGEX = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const CLASS_NAME = 'EmailValidation';

// Logger
const logger = new Logger(CLASS_NAME);

/**
 * Options for EmailValidator
 */
interface EmailValidatorOptions {
  required?: boolean; // Is the email required?
}

/**
 * Custom validator for email format.
 * This validator allows you to validate:
 * - Required emails
 * - Optional emails
 */
@ValidatorConstraint({ name: 'EmailValidator', async: false })
export class EmailValidator implements ValidatorConstraintInterface {
  /**
   * Validate an email with specific options.
   *
   * @param value - The email address to be validated.
   * @param args - The validation arguments that include custom options.
   * @returns True if valid, otherwise false.
   */
  validate(value: any, args: ValidationArguments): boolean {
    const options = args.constraints[0] as EmailValidatorOptions;

    // If required but missing
    if (options.required && (!value || value.trim() === EMPTY_STRING)) {
      logger.error(`${CLASS_NAME} - The field ${args.property} is required.`);
      throw new BadRequestException(DataError.EMAIL_REQUIRED);
    }

    // If optional and not provided, skip validation
    if (!options.required && (value === null || value === undefined)) {
      return true;
    }

    // If not a string
    if (typeof value !== 'string') {
      logger.error(
        `${CLASS_NAME} - The field ${args.property} must be a string.`,
      );
      throw new BadRequestException(DataError.INVALID_EMAIL_FORMAT);
    }

    // Check the email format by regex
    if (!EMAIL_REGEX.test(value)) {
      logger.error(`${CLASS_NAME} - Email format not valid`);
      throw new BadRequestException(DataError.INVALID_EMAIL_FORMAT);
    }

    // Check for spaces
    if (/\s/.test(value)) {
      logger.error(`${CLASS_NAME} - Email should not contain spaces`);
      throw new BadRequestException(DataError.INVALID_EMAIL_FORMAT);
    }

    // Check domain name
    const [_, domain] = value.split('@');
    if (!domain || domain.trim() === '' || !domain.includes('.')) {
      logger.error(`${CLASS_NAME} - Invalid domain`);
      throw new BadRequestException(DataError.INVALID_EMAIL_FORMAT);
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
 * Decorator for Email Validation
 *
 * @param options - Options for email validation (required).
 * @param validationOptions - Class-validator options.
 */
export function IsEmailCustom(
  options: EmailValidatorOptions,
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [options],
      validator: EmailValidator,
    });
  };
}
