import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './button';
import { Checkbox } from './checkbox';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from './dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';

describe('bundled shadcn primitives', () => {
    it('supports keyboard navigation in dropdown menus', async () => {
        const user = userEvent.setup();

        render(
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button>Open actions</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuItem>First action</DropdownMenuItem>
                    <DropdownMenuItem>Second action</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        );

        screen.getByRole('button', { name: 'Open actions' }).focus();
        await user.keyboard('{ArrowDown}');
        expect(screen.getByRole('menuitem', { name: 'First action' })).toHaveFocus();
        await user.keyboard('{ArrowDown}');

        expect(screen.getByRole('menuitem', { name: 'Second action' })).toHaveFocus();
        await user.keyboard('{Escape}');
        expect(screen.getByRole('button', { name: 'Open actions' })).toHaveFocus();
    });

    it('exposes checkbox state changes with the accessible checkbox role', async () => {
        const user = userEvent.setup();
        const onCheckedChange = vi.fn();
        render(<Checkbox aria-label="Select record" onCheckedChange={onCheckedChange} />);

        const checkbox = screen.getByRole('checkbox', { name: 'Select record' });
        expect(checkbox).not.toBeChecked();
        await user.click(checkbox);
        expect(checkbox).toBeChecked();
        expect(onCheckedChange).toHaveBeenCalledWith(true);
    });

    it('supports keyboard selection in the accessible Select primitive', async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Select defaultValue="10" onValueChange={onValueChange}>
                <SelectTrigger aria-label="Rows per page">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                </SelectContent>
            </Select>
        );

        screen.getByRole('combobox', { name: 'Rows per page' }).focus();
        await user.keyboard('{Enter}');
        await user.keyboard('{ArrowDown}');
        await user.keyboard('{Enter}');

        expect(onValueChange).toHaveBeenCalledWith('25');
    });
});
