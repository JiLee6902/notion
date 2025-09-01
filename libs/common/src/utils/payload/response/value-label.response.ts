import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString } from 'class-validator';

export class ValueLabelResponse<T = string, U = string> {
  @ApiProperty({ description: 'Value' })
  @IsString()
  @Transform(({ value }) =>
    value && typeof value === 'string' ? value.trim() : value,
  )
  value!: T | null;

  @ApiProperty({ description: 'Label', required: false })
  label?: U | null;

  constructor(value: T, label: U) {
    this.value = value;
    this.label = label;
  }

  static from<T = string, U = string>(
    value: T,
    label: U,
  ): ValueLabelResponse<T, U> {
    return new ValueLabelResponse<T, U>(value, label);
  }

  /**
   * Formats an enum value into a human-readable label
   * @param enumValue The enum value to format
   * @returns A formatted string with spaces instead of underscores and proper capitalization
   */
  static formatEnumLabel(enumValue: string): string {
    return enumValue
      .replace(/_/g, ' ')
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  /**
   * Creates an array of ValueLabelResponse objects from an array of enum values
   * @param enumValues Array of enum values
   * @returns Array of ValueLabelResponse objects with formatted labels
   */
  static fromEnum<T extends string>(
    enumValues: T[],
  ): ValueLabelResponse<T, string>[] {
    return enumValues.map((value) =>
      ValueLabelResponse.from<T, string>(
        value,
        ValueLabelResponse.formatEnumLabel(value),
      ),
    );
  }
}
