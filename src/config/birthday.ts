export type Birthday = { month: number; day: number; year?: number };

// Set this to the recipient's birth date to include it for every visitor.
export const configuredBirthday: Birthday | null = { month: 12, day: 30, year: 2012 };
