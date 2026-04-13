export const createId = (prefix: string): string => `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
