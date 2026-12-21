import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    // Fast path for a single plain string: no clsx/twMerge overhead.
    if (inputs.length === 1 && typeof inputs[0] === 'string') {
        return inputs[0];
    }
    return twMerge(clsx(inputs));
}
