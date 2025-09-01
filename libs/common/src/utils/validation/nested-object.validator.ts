import {
  registerDecorator,
  validate,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { plainToInstance } from 'class-transformer';

@ValidatorConstraint({ async: true })
export class NestedObjectValidator implements ValidatorConstraintInterface {
  async validate (
    value: Record<string, any>, args: ValidationArguments): Promise<boolean> {
    if (typeof value !== 'object' || value === null) return false;
    const [classType] = args.constraints;
    if (!classType) return false;

    for (const key of Object.keys(value)) {
      const item = value[key];
      if (item === null || item === undefined) return false;
      const obj = plainToInstance(classType, item);
      const errors = await validate(obj);
      if (errors.length > 0) return false;
    }
    return true;
  }

  defaultMessage (args: ValidationArguments) {
    return `${args.property} contains invalid nested objects`;
  }
}

export function IsObjectMap (
  classType: Function,
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'validateObjectMap',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [classType],
      validator: NestedObjectValidator,
    });
  };
}
