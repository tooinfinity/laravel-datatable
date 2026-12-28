/**
 * Shared package-owned class names for DataTable controls.
 *
 * The registry compatibility shims under `registry/data-table/components/ui`
 * render plain elements without styling, so every DataTable component carries
 * its own Tailwind classes instead of relying on the primitives for visuals.
 */

export const dataTableButtonBase =
    'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0';

const dataTableButtonVariants = {
    default: 'bg-primary text-primary-foreground shadow-xs hover:bg-primary/90',
    destructive:
        'bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90',
    outline:
        'border border-input bg-background text-foreground shadow-xs hover:bg-accent hover:text-accent-foreground',
    secondary: 'bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80',
    ghost: 'text-foreground hover:bg-accent hover:text-accent-foreground',
    link: 'text-primary underline-offset-4 hover:underline',
} as const;

const dataTableButtonSizes = {
    default: 'h-9 px-4 py-2',
    sm: 'h-8 rounded-lg px-3 text-sm',
    lg: 'h-10 rounded-lg px-6 text-sm',
    icon: 'h-8 w-8 p-0',
} as const;

export type DataTableButtonVariant = keyof typeof dataTableButtonVariants;
export type DataTableButtonSize = keyof typeof dataTableButtonSizes;

/** Compose a button class matching the shadcn button scale. */
export function dataTableButtonClass(
    variant: DataTableButtonVariant = 'outline',
    size: DataTableButtonSize = 'sm',
    className = ''
): string {
    return [
        dataTableButtonBase,
        dataTableButtonVariants[variant],
        dataTableButtonSizes[size],
        className,
    ]
        .filter(Boolean)
        .join(' ');
}

/** Toolbar filter / sort / view trigger (outlined h-8 button). */
export const dataTableToolbarButtonClass = dataTableButtonClass('outline', 'sm', 'px-3');

/** Square bordered icon button, used by the pagination controls. */
export const dataTableIconButtonClass = dataTableButtonClass('outline', 'icon', 'text-foreground');

export const dataTableInputBase =
    'flex w-full min-w-0 rounded-lg border border-input bg-background text-sm text-foreground shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50';

export const dataTableInputClass = `${dataTableInputBase} h-8 px-3 py-1`;

export const dataTableDropdownContentClass =
    'z-50 min-w-[8rem] overflow-hidden rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md focus:outline-none';

export const dataTableDropdownItemClass =
    'relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50';

export const dataTableDropdownLabelClass =
    'px-2 py-1.5 text-xs font-medium text-muted-foreground';

export const dataTableDropdownSeparatorClass = '-mx-1 my-1 h-px bg-border';

export const dataTableCheckboxClass =
    'h-4 w-4 shrink-0 cursor-pointer appearance-none rounded-[4px] border bg-background shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50';

export const dataTableTableContainerClass =
    'relative w-full overflow-x-auto rounded-lg border border-border bg-background text-foreground';
