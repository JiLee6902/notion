import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

/**
 * Custom validator to check if password and confirmPassword match
 */
@ValidatorConstraint({ name: 'passwordMatch', async: false })
export class PasswordMatchValidator implements ValidatorConstraintInterface {
  validate(value: any, args: ValidationArguments) {
    const [relatedPropertyName] = args.constraints;
    const relatedValue = (args.object as any)[relatedPropertyName];
    const confirmPassword = (args.object as any)['confirmPassword'];

    // Check if new password and confirm password match
    return relatedValue === confirmPassword;
  }

  defaultMessage(args: ValidationArguments) {
    return 'Password confirmation does not match the new password';
  }
}
