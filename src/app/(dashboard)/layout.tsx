import type { ReactNode } from 'react';
import React from 'react';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { DashboardSidebar } from '@/components/DashboardSidebar';
import { DashboardHeader } from '@/components/DashboardHeader';
import { cookies } from 'next/headers';
import { Skeleton } from '@/components/ui/skeleton';

function LoadingFallback() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8">
      <Skeleton className="h-8 w-1/4" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
        <Skeleton className="h-64" />
      </div>
    </div>
  )
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const layout = cookies().get('sidebar_state');
  const defaultOpen = layout ? layout.value === 'true' : true;

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <DashboardSidebar />
      <div className="flex flex-col w-full">
        <DashboardHeader />
        <SidebarInset>
          <React.Suspense fallback={<LoadingFallback />}>
            <div className="p-4 sm:p-6 lg:p-8">{children}</div>
          </React.Suspense>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
