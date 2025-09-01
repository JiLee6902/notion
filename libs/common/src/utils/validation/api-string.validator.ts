import { applyDecorators } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptions } from '@nestjs/swagger';
import { IsStringCustom } from './string.validator';
import { IsOptional, ValidationOptions } from 'class-validator';
import { DataError } from '@watch/error';

/**
 * Combined decorator for string properties with API documentation
 * This decorator combines @ApiProperty and @IsStringCustom
 * into a single decorator to reduce decorator clutter
 *
 * @param options - Options for the decorator
 * @returns A combined decorator
 */
export function ApiStringProperty(
  options: {
    description?: string;
    required?: boolean;
    requiredMessage?: any;
    minLength?: number;
    maxLength?: number;
    example?: string;
    validationOptions?: ValidationOptions;
  } = {},
) {
  const apiPropertyOptions: ApiPropertyOptions = {
    description: options.description,
    required: options.required !== undefined ? options.required : false,
    example: options.example,
  };

  // Add minLength and maxLength to API Property if provided
  if (options.minLength !== undefined) {
    apiPropertyOptions.minLength = options.minLength;
  }

  if (options.maxLength !== undefined) {
    apiPropertyOptions.maxLength = options.maxLength;
  }

  // Create an array of decorators
  const decorators = [
    ApiProperty(apiPropertyOptions),
    IsStringCustom({
      required: options.required,
      requiredMessage: options.requiredMessage,
      minLength: options.minLength,
      maxLength: options.maxLength,
    }, options.validationOptions),
  ];

  // Add IsOptional decorator if required is false
  if (options.required === false) {
    decorators.push(IsOptional());
  }

  return applyDecorators(...decorators);
}
