import { X } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const { toasts, dismiss } = useToast();

    return (
        <>
            {children}
            <div className="fixed top-4 right-4 z-50 max-w-sm space-y-2">
                {toasts.map((toast) => (
                    <Alert
                        key={toast.id}
                        className={`relative ${
                            toast.variant === 'destructive'
                                ? 'border-destructive/50 text-destructive'
                                : toast.variant === 'success'
                                  ? 'border-green-500/50 text-green-700'
                                  : ''
                        }`}
                    >
                        <Button
                            variant="ghost"
                            size="sm"
                            className="absolute top-2 right-2 h-6 w-6 p-0"
                            onClick={() => dismiss(toast.id)}
                        >
                            <X className="h-4 w-4" />
                        </Button>

                        {toast.title && <AlertTitle>{toast.title}</AlertTitle>}
                        {toast.description && (
                            <AlertDescription>
                                {toast.description}
                            </AlertDescription>
                        )}
                    </Alert>
                ))}
            </div>
        </>
    );
}
