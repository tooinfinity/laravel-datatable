import * as React from 'react';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { Check, Minus } from 'lucide-react';

import { cn } from '../lib/utils';

const Checkbox = React.forwardRef<
    React.ElementRef<typeof CheckboxPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
    <CheckboxPrimitive.Root
        ref={ref}
        className={cn(
            'peer size-4 shrink-0 rounded-sm border border-input bg-background text-primary-foreground shadow-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary',
            className,
        )}
        {...props}
    >
        <CheckboxPrimitive.Indicator className="group flex items-center justify-center text-current">
            <Check
                className="size-3.5 group-data-[state=indeterminate]:hidden"
                aria-hidden="true"
            />
            <Minus
                className="hidden size-3.5 group-data-[state=indeterminate]:block"
                aria-hidden="true"
            />
        </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
));
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export type { CheckboxProps } from '@radix-ui/react-checkbox';

export { Checkbox };
