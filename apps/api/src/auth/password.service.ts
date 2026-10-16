import { Injectable } from '@nestjs/common';
import { hash, verify } from '@node-rs/argon2';

/** argon2id (library defaults: memory-hard, OWASP-acceptable). Plaintext never leaves this class. */
@Injectable()
export class PasswordService {
  /**
   * A real hash of a throwaway value. Login verifies against it when the email is unknown, so
   * "no such user" and "wrong password" cost the same time (no user-enumeration timing leak).
   */
  private dummyHash: Promise<string> = hash('timing-equalisation-placeholder');

  hash(plain: string): Promise<string> {
    return hash(plain);
  }

  async verify(storedHash: string | null, plain: string): Promise<boolean> {
    try {
      return await verify(storedHash ?? (await this.dummyHash), plain);
    } catch {
      return false; // malformed hash must never become a 500 or a bypass
    }
  }
}
