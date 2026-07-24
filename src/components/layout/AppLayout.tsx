import { Outlet } from 'react-router-dom';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { Toaster } from '@/components/ui/sonner';
import Sidebar from './Sidebar';

export default function AppLayout() {
  return (
    <SidebarProvider defaultOpen>
      <Sidebar />
      <SidebarInset className="bg-background">
        <main className="p-8">
          <Outlet />
        </main>
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  );
}
