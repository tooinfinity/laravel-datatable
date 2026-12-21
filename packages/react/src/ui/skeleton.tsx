import * as React from 'react';

export type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={className ? `animate-pulse rounded-md bg-muted ${className}` : 'animate-pulse rounded-md bg-muted'}
        {...props}
    />
));
Skeleton.displayName = 'Skeleton';
