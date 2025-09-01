import { Customer } from '@watch/database';

declare global {
  namespace Express {
    interface User {
      id: string;
      email: string;
      role: string;
      customer?: Customer;
    }

    interface Request {
      user?: User;
      cookies: {
        [key: string]: string;
        anonymous_id?: string;
      };
    }
  }
}
