import { AppNavbar } from "@/components/layout/app-navbar";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TooltipProvider>
      <AppNavbar />
      {children}
    </TooltipProvider>
  );
}
