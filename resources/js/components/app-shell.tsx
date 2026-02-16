import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { ToastProvider } from '@/components/toast-provider';
import { SidebarProvider } from '@/components/ui/sidebar';
import type { SharedData } from '@/types';

type Props = {
    children: ReactNode;
    variant?: 'header' | 'sidebar';
};

export function AppShell({ children, variant = 'header' }: Props) {
    const isOpen = usePage<SharedData>().props.sidebarOpen;

    if (variant === 'header') {
        return (
            <ToastProvider>
                <div className="flex min-h-screen w-full flex-col">
                    {children}
                </div>
            </ToastProvider>
        );
    }

    return (
        <ToastProvider>
            <SidebarProvider defaultOpen={isOpen}>{children}</SidebarProvider>
        </ToastProvider>
    );
}
