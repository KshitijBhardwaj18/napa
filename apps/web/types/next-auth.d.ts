import 'next-auth';

declare module 'next-auth' {
  interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
    token: string;
  }
  interface Session {
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      phoneNumber: string;
      token: string;
    };
  }

  interface JWT {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
    token: string;
  }
}
