import * as React from 'react';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';

import { cn } from '../lib/utils';

const DropdownMenu = DropdownMenuPrimitive.Root;
const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
const DropdownMenuLabel = DropdownMenuPrimitive.Label;
const DropdownMenuItem = DropdownMenuPrimitive.Item;
const DropdownMenuCheckboxItem = DropdownMenuPrimitive.CheckboxItem;
const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;
const DropdownMenuRadioItem = DropdownMenuPrimitive.RadioItem;
const DropdownMenuSeparator = DropdownMenuPrimitive.Separator;

const DropdownMenuContent = React.forwardRef<
    React.ElementRef<typeof DropdownMenuPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ children, className, ...props }, ref) => (
    <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
            ref={ref}
            className={cn(
                'w-full max-w-[320px] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md data-(state=open):animate-in data-(state=closed):animate-out data-(state=closed):fade-out-0 data-(state=open):fade-in data-(state=closed):zoom-out-95 data-(state=open):zoom-in-95 data-(side=bottom):slide-in-from-top-2 data-(side=left):slide-in-from-right-2 data-(side=right):slide-in-from-left-2 data-(side=top):slide-in-from-bottom-2',
                className,
            )}
            {...props}
        >
            {children}
        </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Portal>
));
DropdownMenuContent.displayName = 'DropdownMenuContent';

export {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuCheckboxItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuLabel,
};

export type {
    DropdownMenuProps,
    DropdownMenuTriggerProps,
    DropdownMenuContentProps,
    DropdownMenuItemProps,
    DropdownMenuCheckboxItemProps,
    DropdownMenuRadioGroupProps,
    DropdownMenuRadioItemProps,
    DropdownMenuSeparatorProps,
    DropdownMenuLabelProps,
} from '@radix-ui/react-dropdown-menu';
