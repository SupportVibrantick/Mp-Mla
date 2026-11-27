import { useState, useRef, useLayoutEffect } from "react";
import { Link, useLocation } from "wouter";
import { cn, getImageUrl } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  LayoutDashboard,
  Building2,
  Users,
  Settings,
  Shield,
  ChevronLeft,
  ChevronRight,
  LogOut,
  IndianRupeeIcon,
  CalendarDays,
  Puzzle,
  Layers,
  Receipt,
  ArrowUpCircle,
  Database,
  Headphones,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { motion } from "framer-motion";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useSystemSettings } from "@/contexts/SettingsContext";

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

interface NavItem {
  label: string;
  icon: React.ElementType;
  href: string;
  module?: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

export function Sidebar({ collapsed, setCollapsed }: SidebarProps) {
  const { user, logout, canAny } = useAuth();
  const { settings } = useSystemSettings();
  const [logoutOpen, setLogoutOpen] = useState(false);

  const [location] = useLocation();

  const navContainerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const container = navContainerRef.current;
    if (!container) return;

    const savedScroll = sessionStorage.getItem("master_sidebar_scroll_pos");
    if (savedScroll !== null) {
      container.scrollTop = parseInt(savedScroll, 10);
    } else {
      const activeEl = container.querySelector('[data-active="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({ block: "nearest" });
      }
    }
  }, [location]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    sessionStorage.setItem(
      "master_sidebar_scroll_pos",
      e.currentTarget.scrollTop.toString(),
    );
  };

  const navSections: NavSection[] = [
    {
      title: "Main Menu",
      items: [
        { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
        { label: "Live Support Desk", icon: Headphones, href: "/support" },
      ],
    },
    {
      title: "Tenant Management",
      items: [
        {
          label: "Tenant Management",
          icon: Building2,
          href: "/tenants",
          module: "tenants",
        },
        { label: "Platform Users", icon: Users, href: "/users", module: "users" },
        {
          label: "Backups & Recovery",
          icon: Database,
          href: "/backups",
          module: "backups",
        },
      ],
    },
    {
      title: "Subscriptions & Billing",
      items: [
        {
          label: "Plans & Tiers",
          icon: Layers,
          href: "/subscriptions",
          module: "subscriptions",
        },
        {
          label: "Tenant Subscriptions",
          icon: Users,
          href: "/subscriptions/tenants",
          module: "subscriptions",
        },
        {
          label: "Upcoming Renewals",
          icon: CalendarDays,
          href: "/subscriptions/renewals",
          module: "subscriptions",
        },
        {
          label: "Upgrade Requests",
          icon: ArrowUpCircle,
          href: "/subscriptions/upgrade-requests",
          module: "subscriptions",
        },
        {
          label: "Invoices",
          icon: Receipt,
          href: "/subscriptions/invoices",
          module: "subscriptions",
        },
        {
          label: "Payments",
          icon: IndianRupeeIcon,
          href: "/payments",
          module: "payments",
        },
        {
          label: "Modules & Addons",
          icon: Puzzle,
          href: "/modules",
          module: "modules",
        },
      ],
    },
    {
      title: "System & Settings",
      items: [
        {
          label: "Settings",
          icon: Settings,
          href: "/settings",
          module: "settings",
        },
        {
          label: "Profile",
          icon: Users,
          href: "/profile",
        },
      ],
    },
  ];

  const filteredSections = navSections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) =>
          !item.module || canAny(item.module) || user?.role === "SUPER_ADMIN",
      ),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <TooltipProvider delayDuration={0}>
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 80 : 280 }}
        className="h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-r border-slate-200 dark:border-slate-800 flex flex-col fixed left-0 top-0 z-40 transition-all duration-300"
      >
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex-shrink-0">
          {!collapsed && (
            <div className="flex items-center gap-3 overflow-hidden">
              {settings.brand_logo_url ? (
                <div className="h-9 max-w-[140px] flex-shrink-0 flex items-center justify-start">
                  <img
                    src={getImageUrl(settings.brand_logo_url)}
                    alt="Logo"
                    className="h-full w-auto object-contain"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />
                </div>
              ) : (
                <div className="bg-blue-600 text-white p-2 rounded-lg flex-shrink-0">
                  <Shield className="h-5 w-5 text-white" />
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <h1 className="font-heading font-bold text-sm leading-tight truncate text-slate-900 dark:text-white">
                  {settings.platform_name || settings.platform_operator_name || "Platform Master"}
                </h1>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  Super Admin Portal
                </p>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="w-full flex justify-center">
              {settings.brand_logo_url ? (
                <div className="h-8 max-w-[50px] flex items-center justify-center">
                  <img
                    src={getImageUrl(settings.brand_logo_url)}
                    alt="Logo"
                    className="h-full w-auto object-contain"
                  />
                </div>
              ) : (
                <div className="bg-blue-600 text-white p-2 rounded-lg flex items-center justify-center">
                  <Shield className="h-5 w-5 text-white" />
                </div>
              )}
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 h-8 w-8 rounded-lg",
              collapsed && "hidden",
            )}
            onClick={() => setCollapsed(true)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>

        {/* Navigation */}
        <div
          ref={navContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto sidebar-scroll py-3 px-3 space-y-4"
        >
          {filteredSections.map((section, sectionIdx) => (
            <div key={section.title} className="space-y-1">
              {!collapsed ? (
                <div
                  className={cn(
                    "px-2 pt-2 pb-1",
                    sectionIdx > 0 && "pt-3 border-t border-slate-200/70 dark:border-slate-800",
                  )}
                >
                  <p className="text-[11px] uppercase font-semibold text-slate-400 dark:text-slate-500 tracking-wider">
                    {section.title}
                  </p>
                </div>
              ) : (
                sectionIdx > 0 && <div className="border-t border-slate-200/70 dark:border-slate-800 mx-2 my-2" />
              )}

              {section.items.map((item) => {
                const isActive = location === item.href;
                const content = (
                  <div
                    data-active={isActive ? "true" : undefined}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors duration-150 group",
                      isActive
                        ? "bg-blue-600 text-white font-medium shadow-xs"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/60 font-normal",
                    )}
                  >
                    <item.icon
                      className={cn(
                        "h-4.5 w-4.5 shrink-0 transition-colors",
                        isActive ? "text-white" : "text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200",
                      )}
                    />
                    {!collapsed && (
                      <span className="truncate text-xs font-medium">
                        {item.label}
                      </span>
                    )}
                  </div>
                );

                if (collapsed) {
                  return (
                    <Tooltip key={item.href}>
                      <TooltipTrigger asChild>
                        <Link href={item.href}>{content}</Link>
                      </TooltipTrigger>
                      <TooltipContent
                        side="right"
                        sideOffset={14}
                        className="font-medium text-xs ml-1 bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 rounded-md px-2.5 py-1.5"
                      >
                        {item.label}
                      </TooltipContent>
                    </Tooltip>
                  );
                }

                return (
                  <Link key={item.href} href={item.href}>
                    {content}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* Expand Button (when collapsed) */}
        {collapsed && (
          <div className="p-2 flex justify-center border-t border-slate-200 dark:border-slate-800 flex-shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCollapsed(false)}
              className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 rounded-lg"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* User Profile Card */}
        <div className="p-3 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex-shrink-0">
          <div
            className={cn(
              "flex items-center gap-3",
              collapsed ? "justify-center" : "",
            )}
          >
            <Avatar className="h-8.5 w-8.5 border border-slate-200 dark:border-slate-700 shrink-0">
              <AvatarImage src={user?.avatarUrl || ""} />
              <AvatarFallback className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs">
                {user?.name?.substring(0, 2).toUpperCase() || "CN"}
              </AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold truncate text-slate-900 dark:text-white">
                  {user?.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {user?.role}
                </p>
              </div>
            )}
            {!collapsed && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 rounded-lg transition-colors shrink-0"
                onClick={() => setLogoutOpen(true)}
                title="Log Out"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        <AlertDialog open={logoutOpen} onOpenChange={setLogoutOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure you want to log out?</AlertDialogTitle>
              <AlertDialogDescription>
                Any unsaved changes may be lost. You will need to sign in again to access the portal.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => logout()}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Log Out
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </motion.aside>
    </TooltipProvider>
  );
}