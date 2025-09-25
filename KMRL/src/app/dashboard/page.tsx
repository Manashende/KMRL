import { Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { SidebarNav } from '@/components/sidebar-nav';
import { Dashboard } from '@/components/dashboard';
import { Header } from '@/components/header';
import { Chatbot } from '@/components/chatbot';

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar collapsible="icon">
        <SidebarNav />
      </Sidebar>
       <SidebarInset className="flex flex-col">
        <Header title="Dashboard" />
        <main className="flex-1 p-4 md:p-6 relative">
          <Dashboard />
          <Chatbot />
        </main>
      </SidebarInset>
    </div>
  );
}
