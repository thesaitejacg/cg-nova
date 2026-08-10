export type InputRule = 'none' | 'email' | 'phone' | 'alpha' | 'alpha-special' | 'numeric' | 'alphanumeric' | 'alphanumeric-special' | 'password'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@][^\s.@]*\.[^\s@]+$/
const PHONE_PATTERN = /^\+?[\d\s().-]{7,20}$/

export function sanitizeInputValue(value: string, type: InputRule): string {
  switch (type) {
    case 'email': return value.replace(/[^\w@.+\-]/g, '')
    case 'phone': return value.replace(/[^\d+()\s.-]/g, '')
    case 'alpha': return value.replace(/[^a-z]/gi, '')
    case 'alpha-special': return value.replace(/[^a-z\s.,!?'()&@#/_-]/gi, '')
    case 'numeric': return value.replace(/\D/g, '')
    case 'alphanumeric': return value.replace(/[^a-z\d]/gi, '')
    case 'alphanumeric-special': return value.replace(/[^\w\s@.+\-]/g, '')
    case 'password': return value.replace(/[^\x20-\x7E]/g, '')
    default: return value
  }
}

const VALIDATORS: Record<InputRule, (value: string) => string | undefined> = {
  'none': () => undefined,
  'email': value => EMAIL_PATTERN.test(value) ? undefined : 'Enter a valid email address',
  'phone': value => PHONE_PATTERN.test(value) ? undefined : 'Enter a valid phone number',
  'alpha': value => /^[a-z]+$/i.test(value) ? undefined : 'Use letters only',
  'alpha-special': value => /^[a-z\s.,!?'()&@#/_-]+$/i.test(value) ? undefined : 'Use letters and permitted symbols only',
  'numeric': value => /^\d+$/.test(value) ? undefined : 'Use numbers only',
  'alphanumeric': value => /^[a-z\d]+$/i.test(value) ? undefined : 'Use letters and numbers only',
  'alphanumeric-special': value => /^[\w\s@.+\-]+$/.test(value) ? undefined : 'Use letters, numbers, and permitted symbols only',
  'password': value => /^[\x20-\x7E]+$/.test(value) ? undefined : 'Use letters, numbers, and standard symbols only',
}

export function validateInputValue(value: string, type: InputRule, minLength?: number, maxLength?: number): string | undefined {
  const length = type === 'phone' ? value.replace(/\D/g, '').length : value.length
  if (minLength !== undefined && length < minLength)
    return type === 'phone' ? `Must contain at least ${minLength} digits` : `Must be at least ${minLength} characters`
  if (maxLength !== undefined && length > maxLength)
    return type === 'phone' ? `Must contain no more than ${maxLength} digits` : `Must be no more than ${maxLength} characters`
  return value ? VALIDATORS[type](value) : undefined
}
