export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function generateSessionId(): string {
  return `sess-${generateId()}`;
}

export function maskSensitiveData(data: Record<string, unknown>, sensitiveKeys: string[] = ['password', 'token', 'secret', 'creditCard', 'ssn', 'email']): Record<string, unknown> {
  const masked = { ...data };
  for (const key of Object.keys(masked)) {
    if (sensitiveKeys.some(sk => key.toLowerCase().includes(sk.toLowerCase()))) {
      masked[key] = '[REDACTED]';
    } else if (typeof masked[key] === 'object' && masked[key] !== null) {
      masked[key] = maskSensitiveData(masked[key] as Record<string, unknown>, sensitiveKeys);
    }
  }
  return masked;
}
