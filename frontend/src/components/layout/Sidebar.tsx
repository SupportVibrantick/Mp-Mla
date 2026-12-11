import { useState, useRef, useLayoutEffect, useEffect } from "react";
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
  MessageSquareWarning,
  ClipboardList,
  Building2,
  Users,
  UserCheck,
  Map,
  BarChart3,
  Settings,
  Shield,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
  BarChart4,
  BarChart,
  Landmark,
  IndianRupeeIcon,
  Cake,
  Trash2,
  CalendarDays,
  CreditCard,
  FileText,
  Contact2,
  FolderOpen,
  Palette,
  Globe,
  Share2,
  PhoneCall,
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

interface SubNavItem {
  label: string;
  href: string;
  module?: string;
  group?: string;
}

interface NavItem {
  label: string;
  icon: React.ElementType;
  href: string;
  module?: string;
  children?: SubNavItem[];
}

interface NavSection {
  title: string;
  items: NavItem[];
}

export function Sidebar({ collapsed, setCollapsed }: SidebarProps) {
  const { user, logout, canAny, hasModule } = useAuth();
  const { settings } = useSystemSettings();
  const [location] = useLocation();
  const [logoutOpen, setLogoutOpen] = useState(false);

  const navContainerRef = useRef<HTMLDivElement>(null);

  const isChildRouteActive = (childHref: string, currentLoc: string) => {
    if (currentLoc === childHref) return true;
    if (childHref === "/geography/wards") {
      return (
        currentLoc.startsWith("/geography/wards") ||
        currentLoc.startsWith("/wards")
      );
    }
    if (childHref === "/geography") {
      return currentLoc === "/geography";
    }
    if (childHref === "/schemes") {
      return currentLoc === "/schemes";
    }
    return currentLoc === childHref || currentLoc.startsWith(childHref + "/");
  };

  const isParentRouteActive = (item: NavItem, currentLoc: string) => {
    if (currentLoc === item.href) return true;
    if (item.children && item.children.length > 0) {
      return item.children.some((c) => isChildRouteActive(c.href, currentLoc));
    }
    // Prevent prefix collision for sibling routes with overlapping URLs:
    // e.g. /reports vs /reports/pdf, /leaders vs /leaders/birthdays
    if (item.href === "/reports") {
      return (
        currentLoc === "/reports" ||
        (currentLoc.startsWith("/reports/") && !currentLoc.startsWith("/reports/pdf"))
      );
    }
    if (item.href === "/leaders") {
      return (
        currentLoc === "/leaders" ||
        (currentLoc.startsWith("/leaders/") && !currentLoc.startsWith("/leaders/birthdays"))
      );
    }
    return currentLoc.startsWith(item.href + "/");
  };

  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>(
    () => {
      const initial: Record<string, boolean> = {
        "Geography Management":
          location.startsWith("/geography") || location.startsWith("/wards"),
      };
      if (location.startsWith("/schemes")) initial["Schemes"] = true;
      return initial;
    },
  );

  useEffect(() => {
    if (location.startsWith("/geography") || location.startsWith("/wards")) {
      setOpenSubmenus((prev) => ({ ...prev, "Geography Management": true }));
    }
    if (location.startsWith("/schemes")) {
      setOpenSubmenus((prev) => ({ ...prev, "Schemes": true }));
    }
  }, [location]);

  const toggleSubmenu = (label: string) => {
    setOpenSubmenus((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  useLayoutEffect(() => {
    const container = navContainerRef.current;
    if (!container) return;

    const savedScroll = sessionStorage.getItem("sidebar_scroll_pos");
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
      "sidebar_scroll_pos",
      e.currentTarget.scrollTop.toString(),
    );
  };

  const navSections: NavSection[] = [
    {
      title: "Main Menu",
      items: [
        { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
        {
          label: "Reports and Statistics",
          icon: BarChart3,
          href: "/reports",
          module: "reports",
        },
        {
          label: "Meeting Reports",
          icon: FileText,
          href: "/reports/pdf",
          module: "reports",
        },
      ],
    },
    {
      title: "Constituency & Infra",
      items: [
        {
          label: "Geography Management",
          icon: Map,
          href: "/geography",
          module: "constituency",
          children: [
            { label: "Overview", href: "/geography" },
            {
              label: "Constituencies",
              href: "/geography/constituencies",
              group: "Electoral",
            },
            // { label: "Representative Profile", href: "/geography/representative", group: "Electoral" },
            {
              label: "Districts",
              href: "/geography/districts",
              group: "Administrative",
            },
            {
              label: "Blocks",
              href: "/geography/blocks",
              group: "Administrative",
            },
            {
              label: "Towns / Villages",
              href: "/geography/town-villages",
              group: "Administrative",
            },
            {
              label: "Wards",
              href: "/geography/wards",
              group: "Administrative",
              module: "wards",
            },
            {
              label: "Polling Locations",
              href: "/geography/polling-locations",
              group: "Polling & Elections",
            },
            {
              label: "Booths",
              href: "/geography/booths",
              group: "Polling & Elections",
            },
            {
              label: "Bulk Import",
              href: "/geography/import",
              group: "Data Management",
            },
          ],
        },
        {
          label: "Projects",
          icon: ClipboardList,
          href: "/projects",
          module: "projects",
        },
        {
          label: "Public Facilities",
          icon: Building2,
          href: "/public-facilities",
          module: "institutions",
        },
        {
          label: "Departments",
          icon: Landmark,
          href: "/departments",
          module: "departments",
        },
        {
          label: "Funds",
          icon: IndianRupeeIcon,
          href: "/funds",
          module: "funds",
        },
        {
          label: "Schemes",
          icon: FileText,
          href: "/schemes",
          module: "schemes",
          children: [
            { label: "All Schemes", href: "/schemes" },
            {
              label: "Applications",
              href: "/schemes/applications",
              module: "scheme_applications",
            },
          ],
        },
        {
          label: "Tasks",
          icon: ClipboardList,
          href: "/tasks",
          module: "tasks",
        },
      ],
    },
    {
      title: "People & Community",
      items: [
        {
          label: "Voter List",
          icon: UserCheck,
          href: "/voter-list",
          module: "voter_list",
        },
        {
          label: "Ward Volunteers",
          icon: Users,
          href: "/volunteers",
          module: "volunteers",
        },
        {
          label: "Demographics",
          icon: BarChart,
          href: "/demographics",
          module: "demographics",
        },
        {
          label: "Community Groups",
          icon: Users,
          href: "/community",
          module: "community_groups",
        },
        {
          label: "Local Representatives",
          icon: Users,
          href: "/leaders",
          module: "leaders",
        },
        {
          label: "Birthdays",
          icon: Cake,
          href: "/leaders/birthdays",
          module: "leaders",
        },
      ],
    },
    {
      title: "Engagement & Operations",
      items: [
        {
          label: "Public Requests",
          icon: MessageSquareWarning,
          href: "/public-requests",
          module: "grievances",
        },
        {
          label: "Meetings",
          icon: CalendarDays,
          href: "/meetings",
          module: "meeting",
        },
        {
          label: "Events",
          icon: CalendarDays,
          href: "/events",
          module: "events",
        },
        {
          label: "Helpline Numbers",
          icon: PhoneCall,
          href: "/helplines",
        },
        {
          label: "Janata Darbar",
          icon: Users,
          href: "/janata-darbar",
          module: "janata_darbar",
        },
        {
          label: "Appointments",
          icon: CalendarDays,
          href: "/appointments",
          module: "appointments",
        },
        {
          label: "Competitor Analysis",
          icon: BarChart4,
          href: "/competitor-analysis",
          module: "competitors",
        },
        {
          label: "CRM Contacts",
          icon: Contact2,
          href: "/crm/contacts",
          module: "crm",
        },
        {
          label: "Documents",
          icon: FolderOpen,
          href: "/documents",
          module: "documents",
        },
      ],
    },
    {
      title: "Media & Digital Hub",
      items: [
        {
          label: "Creative Studio",
          icon: Palette,
          href: "/creatives",
          module: "creative",
        },
        {
          label: "Website Builder",
          icon: Globe,
          href: "/websites",
        },
        {
          label: "Social Media Hub",
          icon: Share2,
          href: "/social",
        },
      ],
    },
    {
      title: "Administration",
      items: [
        {
          label: "User Management",
          icon: Users,
          href: "/users",
          module: "users",
        },
        {
          label: "Permissions",
          icon: Shield,
          href: "/permissions",
          module: "users",
        },
        {
          label: "Billing",
          icon: CreditCard,
          href: "/billing",
        },
        {
          label: "Settings",
          icon: Settings,
          href: "/settings",
          module: "settings",
        },
        {
          label: "Audit Logs",
          icon: Shield,
          href: "/audit-logs",
          module: "audit_logs",
        },
        {
          label: "Recycle Bin",
          icon: Trash2,
          href: "/recycle-bin",
          module: "recycle_bin",
        },
      ],
    },
  ];

  const volunteerSections: NavSection[] = [
    {
      title: "Field Portal",
      items: [
        {
          label: "Volunteer Portal",
          icon: ShieldCheck,
          href: "/volunteer/dashboard",
        },
      ],
    },
  ];

  const filteredSections =
    user?.role === "WARD_VOLUNTEER"
      ? volunteerSections
      : navSections
          .map((section) => ({
            ...section,
            items: section.items
              .filter(
                (item) =>
                  !item.module ||
                  (hasModule(item.module) &&
                    (canAny(item.module) || user?.role === "SYSTEM_ADMIN")),
              )
              .map((item) => {
                if (item.children) {
                  return {
                    ...item,
                    children: item.children.filter(
                      (child) =>
                        !child.module ||
                        (hasModule(child.module) &&
                          (canAny(child.module) || user?.role === "SYSTEM_ADMIN")),
                    ),
                  };
                }
                return item;
              }),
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
              { settings.brand_logo_url ? (
                <div className="h-9 max-w-[140px] flex-shrink-0 flex items-center justify-start">
                  <img
                    src={getImageUrl( settings.brand_logo_url)}
                    alt="Logo"
                    className="h-full w-auto object-contain"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />
                </div>
              ) : (
                <div className="bg-blue-600 text-white p-2 rounded-lg flex-shrink-0">
                  <Landmark className="h-5 w-5 text-white" />
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <h1 className="font-heading font-bold text-sm leading-tight truncate text-slate-900 dark:text-white">
                  {settings.platform_name || "MP/MLA Platform"}
                </h1>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {user?.tenant?.constituencyName ? `${user.tenant.constituencyName}` : user?.tenant?.name || "Constituency Management"}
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
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />
                </div>
              ) : (
                <div className="bg-blue-600 text-white p-2 rounded-lg flex items-center justify-center">
                  <Landmark className="h-5 w-5 text-white" />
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
                sectionIdx > 0 && (
                  <div className="border-t border-slate-200/70 dark:border-slate-800 mx-2 my-2" />
                )
              )}

              {section.items.map((item) => {
                const hasChildren = !!(
                  item.children && item.children.length > 0
                );
                const isSubmenuOpen = !!openSubmenus[item.label];
                const isItemActive = isParentRouteActive(item, location);

                const content = (
                  <div
                    data-active={isItemActive ? "true" : undefined}
                    onClick={(e) => {
                      if (hasChildren && !collapsed) {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleSubmenu(item.label);
                      }
                    }}
                    className={cn(
                      "flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-colors duration-150 group",
                      isItemActive && !hasChildren
                        ? "bg-blue-600 text-white font-medium shadow-xs"
                        : isItemActive && hasChildren
                        ? "bg-slate-200/70 dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/60 font-normal",
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <item.icon
                        className={cn(
                          "h-4.5 w-4.5 shrink-0 transition-colors",
                          isItemActive && !hasChildren
                            ? "text-white"
                            : isItemActive && hasChildren
                            ? "text-blue-600 dark:text-blue-400"
                            : "text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200",
                        )}
                      />
                      {!collapsed && (
                        <span className="truncate text-xs font-medium">
                          {item.label}
                        </span>
                      )}
                    </div>
                    {hasChildren && !collapsed && (
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 shrink-0 transition-transform duration-200",
                          isItemActive && !hasChildren
                            ? "text-white/80"
                            : "text-slate-400 group-hover:text-slate-600 dark:text-slate-500",
                          isSubmenuOpen && "transform rotate-180",
                        )}
                      />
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
                  <div key={item.href} className="space-y-0.5">
                    {hasChildren ? (
                      <div>
                        {content}
                        {isSubmenuOpen && (
                          <div className="space-y-0.5 mt-1 ml-4 pl-3 border-l border-slate-200 dark:border-slate-800">
                            {(() => {
                              let lastGroup = "";
                              return item.children!.map((child) => {
                                const showGroupHeader =
                                  child.group && child.group !== lastGroup;
                                if (child.group) {
                                   lastGroup = child.group;
                                }
                                const isChildActive = isChildRouteActive(child.href, location);
                                return (
                                  <div key={child.href} className="space-y-0.5">
                                    {showGroupHeader && (
                                      <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 tracking-wider pl-2 pt-2 pb-0.5 uppercase">
                                        {child.group}
                                      </div>
                                    )}
                                    <Link href={child.href}>
                                      <div
                                        data-active={isChildActive ? "true" : undefined}
                                        className={cn(
                                          "flex items-center px-2.5 py-1.5 rounded-md cursor-pointer transition-colors text-xs",
                                          isChildActive
                                            ? "bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-semibold"
                                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800/40",
                                        )}
                                      >
                                        <span className="truncate">
                                          {child.label}
                                        </span>
                                      </div>
                                    </Link>
                                  </div>
                                );
                              });
                            })()}
                          </div>
                        )}
                      </div>
                    ) : (
                      <Link href={item.href}>{content}</Link>
                    )}
                  </div>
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
