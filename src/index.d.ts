export interface MinorUnitOptions { currency: string; scale: number; locale?: string }
export function formatMinorUnits(amount: number | bigint | string, options: MinorUnitOptions): string;
