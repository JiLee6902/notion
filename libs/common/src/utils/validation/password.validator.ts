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
const CLASS_NAME = 'DataValidation';
const EMPTY_STRING = '';

// Regex cho ký tự đặc biệt
const SPECIAL_CHARACTER_REGEX = /[!@#$%^&*(),.?":{}|<>]/;

// Logger
const logger = new Logger(CLASS_NAME);

/**
 * Options for PasswordValidator
 */
interface PasswordValidatorOptions {
  required?: boolean; // Is the password required?
  minLength?: number; // Minimum length of the password
  maxLength?: number; // Maximum length of the password
  mustContainSpecialCharacter?: boolean; // Should contain special character
}

/**
 * Custom validator for password validation.
 * This validator allows you to validate:
 * - Required password
 * - Optional password
 * - Min and max length
 * - Special character requirement
 */
@ValidatorConstraint({ name: 'PasswordValidator', async: false })
export class PasswordValidator implements ValidatorConstraintInterface {
  /**
   * Validate a password with specific options.
   *
   * @param value - The password to be validated.
   * @param args - The validation arguments that include custom options.
   * @returns True if valid, otherwise false.
   */
  validate(value: any, args: ValidationArguments): boolean {
    const options = args.constraints[0] as PasswordValidatorOptions;

    // If required but missing
    if (options.required && (!value || value.trim() === EMPTY_STRING)) {
      logger.error(`${CLASS_NAME} - The field ${args.property} is required.`);
      throw new BadRequestException(DataError.PASSWORD_REQUIRED);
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
      throw new BadRequestException(DataError.PASSWORD_TOO_WEAK);
    }

    // Check password length
    const minLength = options.minLength ?? 8;
    const maxLength = options.maxLength ?? 20;

    if (value.length < minLength) {
      logger.error(
        `${CLASS_NAME} - The field ${args.property} must be at least ${minLength} characters.`,
      );
      throw new BadRequestException(DataError.PASSWORD_TOO_SHORT);
    }

    if (value.length > maxLength) {
      logger.error(
        `${CLASS_NAME} - The field ${args.property} must not exceed ${maxLength} characters.`,
      );
      throw new BadRequestException(DataError.PASSWORD_TOO_LONG);
    }

    // Check for special characters if required
    if (
      options.mustContainSpecialCharacter &&
      !SPECIAL_CHARACTER_REGEX.test(value)
    ) {
      logger.error(
        `${CLASS_NAME} - Password must contain at least one special character.`,
      );
      throw new BadRequestException(DataError.PASSWORD_MISSING_SPECIAL_CHAR);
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
 * Decorator for Password Validation
 *
 * @param options - Options for password validation (required, minLength, maxLength, mustContainSpecialCharacter).
 * @param validationOptions - Class-validator options.
 */
export function IsPasswordCustom(
  options: PasswordValidatorOptions,
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [options],
      validator: PasswordValidator,
    });
  };
}
