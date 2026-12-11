import { describe, expect, test } from 'vitest';
import { validateEmail, validatePassword } from '../validators';
import { getBotResponse } from '../chatbotLogic';

describe('validators', () => {
  test('accepts a normal email and rejects a malformed one', () => {
    expect(validateEmail('player@example.com')).toBe(true);
    expect(validateEmail('player@example')).toBe(false);
  });

  test('password needs upper, lower, digit, symbol and 8+ chars', () => {
    expect(validatePassword('Passw0rd!')).toBe(true);
    expect(validatePassword('password')).toBe(false);
  });
});

describe('chatbot', () => {
  test('answers a shipping question', () => {
    expect(getBotResponse('How long is shipping?').toLowerCase()).toContain('shipping');
  });

  test('falls back for unknown input', () => {
    expect(getBotResponse('zzzz qqqq')).toContain('didn’t understand');
  });
});
