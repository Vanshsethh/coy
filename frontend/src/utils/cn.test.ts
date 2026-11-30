import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn utility', () => {
  it('joins truthy class names and filters falsy values', () => {
    expect(cn('base', false, null, undefined, 'active')).toBe('base active');
  });
});

