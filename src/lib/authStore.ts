/**
 * AuthStore - Mock authentication layer for MediTrack
 */

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: 'patient' | 'doctor';
}

const MOCK_USERS: AuthenticatedUser[] = [
  {
    id: 'usr_1',
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@example.com',
    role: 'patient'
  },
  {
    id: 'doc_2',
    name: 'Dr. Raymond Pierce',
    email: 'doctor@example.com',
    role: 'doctor'
  }
];

export class AuthStore {
  /**
   * Mock login verification
   */
  static async login(email: string, password: string): Promise<AuthenticatedUser> {
    // Simulate API network latency
    await new Promise(resolve => setTimeout(resolve, 1000));

    const normalizedEmail = email.toLowerCase().trim();
    const user = MOCK_USERS.find(u => u.email === normalizedEmail);

    if (!user) {
      throw new Error('Email address not registered. Try "sarah.jenkins@example.com" or "doctor@example.com".');
    }

    if (password !== 'password123') {
      throw new Error('Incorrect password. Please try "password123".');
    }

    return user;
  }

  /**
   * Save session in localStorage
   */
  static setSession(user: AuthenticatedUser, rememberMe: boolean = false): void {
    const sessionData = JSON.stringify(user);
    if (rememberMe) {
      localStorage.setItem('meditrack_auth_session', sessionData);
    } else {
      sessionStorage.setItem('meditrack_auth_session', sessionData);
    }
  }

  /**
   * Retrieve active session from localStorage or sessionStorage
   */
  static getSession(): AuthenticatedUser | null {
    const localSession = localStorage.getItem('meditrack_auth_session');
    if (localSession) {
      try {
        return JSON.parse(localSession);
      } catch {
        return null;
      }
    }

    const tempSession = sessionStorage.getItem('meditrack_auth_session');
    if (tempSession) {
      try {
        return JSON.parse(tempSession);
      } catch {
        return null;
      }
    }

    return null;
  }

  /**
   * Delete session (logout)
   */
  static clearSession(): void {
    localStorage.removeItem('meditrack_auth_session');
    sessionStorage.removeItem('meditrack_auth_session');
  }

  /**
   * Check if user is authenticated
   */
  static isAuthenticated(): boolean {
    return this.getSession() !== null;
  }
}
