"use client";

import {
  MutationCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { toast } from "@/shared/stores/use-toast-store";
import { TerminalToaster } from "@/shared/ui/toaster";

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        mutationCache: new MutationCache({
          onError: (error, _variables, _context, mutation) => {
            if (mutation.meta?.skipGlobalErrorToast) {
              return;
            }
            const customTitle =
              typeof mutation.meta?.errorTitle === "string"
                ? mutation.meta.errorTitle
                : "Action Failed";
            toast.apiError(error, customTitle);
          },
        }),
        defaultOptions: {
          queries: {
            staleTime: 15 * 1000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <TerminalToaster />
    </QueryClientProvider>
  );
}
