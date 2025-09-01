import { IsObject, IsOptional } from 'class-validator';
import { plainToInstance, Transform } from 'class-transformer';
import { applyDecorators } from '@nestjs/common';
import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import {
  generateExampleForTranslations,
} from '@watch/common/utils/payload/response/multiple-language.response';
import { IsObjectMap } from './nested-object.validator';

/**
 * Combined decorator for translation maps
 * This decorator combines @ApiProperty, @IsOptional, @IsObject, @IsObjectMap, and @Transform
 * into a single decorator to reduce decorator clutter
 *
 * @param classType - The class type for the translation object
 * @param options - Additional options for the decorator
 * @returns A combined decorator
 */
export function IsTranslationMap (
  classType: Function,
  options: {
    description?: string;
    required?: boolean;
    message?: string;
  } = {},
) {
  return applyDecorators(
    ApiProperty({
      description: options.description ||
        'Translations for different languages',
      type: 'object',
      required: options.required !== undefined ? [options.required.toString()] : [],
      additionalProperties: {
        type: 'object',
        $ref: getSchemaPath(classType),
      },
      example: generateExampleForTranslations(classType as any),
    }),
    IsOptional(),
    IsObject(),
    IsObjectMap(classType, {
      message: options.message || 'translations contains invalid data',
    }),
    Transform(
      ({ value }) => typeof value !== 'object' || value === null
        ? value
        : Object.entries(value).reduce((acc, [key, val]) => {
          acc[key] = plainToInstance(classType as any, val);
          return acc;
        }, {} as Record<string, any>),
      { toClassOnly: true },
    ),
  );
}
