import * as React from 'react';
import type {
    HTMLAttributes,
    TableHTMLAttributes,
    ThHTMLAttributes,
    TdHTMLAttributes,
} from 'react';

export type TableProps = React.ComponentPropsWithRef<'table'> & TableHTMLAttributes<HTMLTableElement>;

const Table = React.forwardRef<HTMLTableElement, TableProps>(({ className, ...props }, ref) => (
    <table
        ref={ref}
        className={className ? `w-full caption-bottom text-sm ${className}` : 'w-full caption-bottom text-sm'}
        {...props}
    />
));
Table.displayName = 'Table';

export type TableCaptionProps = HTMLAttributes<HTMLTableCaptionElement>;

const TableCaption = React.forwardRef<HTMLTableCaptionElement, TableCaptionProps>(
    ({ className, ...props }, ref) => (
        <caption
            ref={ref}
            className={className ? `mt-4 text-sm text-muted-foreground ${className}` : 'mt-4 text-sm text-muted-foreground'}
            {...props}
        />
    ),
);
TableCaption.displayName = 'TableCaption';

export type TableHeaderProps = HTMLAttributes<HTMLTableSectionElement>;

const TableHeader = React.forwardRef<HTMLTableSectionElement, TableHeaderProps>(
    ({ className, ...props }, ref) => <thead ref={ref} className={className ?? ''} {...props} />,
);
TableHeader.displayName = 'TableHeader';

export type TableBodyProps = HTMLAttributes<HTMLTableSectionElement>;

const TableBody = React.forwardRef<HTMLTableSectionElement, TableBodyProps>(
    ({ className, ...props }, ref) => <tbody ref={ref} className={className ?? ''} {...props} />,
);
TableBody.displayName = 'TableBody';

export type TableFooterProps = HTMLAttributes<HTMLTableSectionElement>;

const TableFooter = React.forwardRef<HTMLTableSectionElement, TableFooterProps>(
    ({ className, ...props }, ref) => <tfoot ref={ref} className={className ?? ''} {...props} />,
);
TableFooter.displayName = 'TableFooter';

export type TableHeadProps = React.ComponentPropsWithRef<'th'> & ThHTMLAttributes<HTMLTableCellElement>;

const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
    ({ className, ...props }, ref) => (
        <th
            ref={ref}
            className={className ? `align-middle ${className}` : 'align-middle'}
            {...props}
        />
    ),
);
TableHead.displayName = 'TableHead';

export type TableRowProps = HTMLAttributes<HTMLTableRowElement>;

const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(
    ({ className, ...props }, ref) => <tr ref={ref} className={className ?? ''} {...props} />,
);
TableRow.displayName = 'TableRow';

export type TableCellProps = React.ComponentPropsWithRef<'td'> & TdHTMLAttributes<HTMLTableCellElement>;

const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
    ({ className, ...props }, ref) => (
        <td
            ref={ref}
            className={className ? `align-middle ${className}` : 'align-middle'}
            {...props}
        />
    ),
);
TableCell.displayName = 'TableCell';

export {
    Table,
    TableCaption,
    TableHeader,
    TableBody,
    TableFooter,
    TableHead,
    TableRow,
    TableCell,
};
