import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { 
  Video, 
  Database,
  Wifi,
  Monitor,
  Palette,
  BookOpen,
  Settings,
  Download,
  Activity
} from "lucide-react";
import { useAssets } from "@/hooks/use-assets";
import { useFilters } from "@/hooks/use-filters";

interface AppSidebarProps {
  className?: string;
}

interface NavigationLinkItem {
  title: string;
  icon: any;
  url: string;
  count?: number;
  isActive?: boolean;
}

interface NavigationClickItem {
  title: string;
  icon: any;
  count: number;
  onClick: () => void;
  isActive: boolean;
}

interface NavigationGroup {
  title: string;
  items: (NavigationLinkItem | NavigationClickItem)[];
}

export function AppSidebar({ className }: AppSidebarProps) {
  const [location] = useLocation();
  const { facetCounts, filters, updateFilter } = useAssets();
  const { toggleArrayFilter } = useFilters();

  const navigationItems: NavigationGroup[] = [
    {
      title: "Browse",
      items: [
        {
          title: "All Assets",
          icon: Database,
          url: "/",
          count: facetCounts.total,
          isActive: location === "/"
        }
      ]
    },
    {
      title: "Protocols",
      items: [
        {
          title: "HLS",
          icon: () => <div className="w-2 h-2 bg-green-500 rounded-full" />,
          count: facetCounts.protocols.hls || 0,
          onClick: () => toggleArrayFilter(filters, updateFilter, 'protocols', 'hls'),
          isActive: filters.protocols.includes('hls')
        },
        {
          title: "DASH",
          icon: () => <div className="w-2 h-2 bg-blue-500 rounded-full" />,
          count: facetCounts.protocols.dash || 0,
          onClick: () => toggleArrayFilter(filters, updateFilter, 'protocols', 'dash'),
          isActive: filters.protocols.includes('dash')
        },
        {
          title: "CMAF",
          icon: () => <div className="w-2 h-2 bg-purple-500 rounded-full" />,
          count: facetCounts.protocols.cmaf || 0,
          onClick: () => toggleArrayFilter(filters, updateFilter, 'protocols', 'cmaf'),
          isActive: filters.protocols.includes('cmaf')
        },
        {
          title: "Smooth",
          icon: () => <div className="w-2 h-2 bg-orange-500 rounded-full" />,
          count: facetCounts.protocols.smooth || 0,
          onClick: () => toggleArrayFilter(filters, updateFilter, 'protocols', 'smooth'),
          isActive: filters.protocols.includes('smooth')
        }
      ]
    },
    {
      title: "Video Specs",
      items: [
        {
          title: "4K / UHD",
          icon: Monitor,
          count: facetCounts.resolutions['4K'] || 0,
          onClick: () => toggleArrayFilter(filters, updateFilter, 'resolutions', '4K'),
          isActive: filters.resolutions.includes('4K')
        },
        {
          title: "8K",
          icon: Monitor,
          count: facetCounts.resolutions['8K'] || 0,
          onClick: () => toggleArrayFilter(filters, updateFilter, 'resolutions', '8K'),
          isActive: filters.resolutions.includes('8K')
        },
        {
          title: "HEVC/H.265",
          icon: Activity,
          count: facetCounts.codecs.hevc || 0,
          onClick: () => toggleArrayFilter(filters, updateFilter, 'codecs', 'hevc'),
          isActive: filters.codecs.includes('hevc')
        },
        {
          title: "AV1",
          icon: Activity,
          count: facetCounts.codecs.av1 || 0,
          onClick: () => toggleArrayFilter(filters, updateFilter, 'codecs', 'av1'),
          isActive: filters.codecs.includes('av1')
        }
      ]
    },
    {
      title: "HDR & Advanced",
      items: [
        {
          title: "HDR10",
          icon: () => <div className="w-2 h-2 bg-yellow-500 rounded-full" />,
          count: facetCounts.hdr.hdr10 || 0,
          onClick: () => toggleArrayFilter(filters, updateFilter, 'hdr', 'hdr10'),
          isActive: filters.hdr.includes('hdr10')
        },
        {
          title: "HLG",
          icon: () => <div className="w-2 h-2 bg-green-500 rounded-full" />,
          count: facetCounts.hdr.hlg || 0,
          onClick: () => toggleArrayFilter(filters, updateFilter, 'hdr', 'hlg'),
          isActive: filters.hdr.includes('hlg')
        },
        {
          title: "Dolby Vision",
          icon: () => <div className="w-2 h-2 bg-purple-500 rounded-full" />,
          count: facetCounts.hdr.dovi || 0,
          onClick: () => toggleArrayFilter(filters, updateFilter, 'hdr', 'dovi'),
          isActive: filters.hdr.includes('dovi')
        }
      ]
    },
    {
      title: "Resources",
      items: [
        {
          title: "Testing Guide",
          icon: BookOpen,
          url: "/resources"
        },
        {
          title: "Player Tools",
          icon: Settings,
          url: "/resources#tools"
        },
        {
          title: "Glossary",
          icon: BookOpen,
          url: "/resources#glossary"
        }
      ]
    }
  ];

  return (
    <Sidebar className={className}>
      <SidebarHeader className="border-b">
        <div className="flex items-center space-x-3 px-4 py-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Video className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-semibold text-sm">Video Assets</h1>
            <p className="text-xs text-muted-foreground">Portal v0.1</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {navigationItems.map((group) => (
          <SidebarGroup key={group.title}>
            <SidebarGroupLabel className="px-3 mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {group.title}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isLinkItem = 'url' in item;
                  const clickItem = item as NavigationClickItem;
                  const linkItem = item as NavigationLinkItem;
                  
                  return (
                    <SidebarMenuItem key={item.title}>
                      {isLinkItem ? (
                        <SidebarMenuButton
                          asChild
                          className={cn(
                            "flex items-center px-3 py-2 text-sm rounded-md transition-colors",
                            linkItem.isActive && "bg-accent text-accent-foreground font-medium"
                          )}
                        >
                          <Link href={linkItem.url}>
                            {typeof item.icon === 'function' ? (
                              <item.icon />
                            ) : (
                              <item.icon className="w-4 h-4 mr-3" />
                            )}
                            {item.title}
                            {linkItem.count !== undefined && (
                              <span className="ml-auto text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                                {linkItem.count}
                              </span>
                            )}
                          </Link>
                        </SidebarMenuButton>
                      ) : (
                        <SidebarMenuButton
                          onClick={clickItem.onClick}
                          className={cn(
                            "flex items-center w-full px-3 py-2 text-sm rounded-md hover:bg-accent text-left transition-colors",
                            clickItem.isActive && "bg-accent text-accent-foreground"
                          )}
                        >
                          {typeof item.icon === 'function' ? (
                            <item.icon />
                          ) : (
                            <item.icon className="w-4 h-4 mr-3" />
                          )}
                          {item.title}
                          <span className="ml-auto text-xs text-muted-foreground">
                            {clickItem.count}
                          </span>
                        </SidebarMenuButton>
                      )}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <div className="text-xs text-muted-foreground space-y-1">
          <p>Dataset: v0.1 (Aug 2025)</p>
          <p>Last updated: 2 hours ago</p>
          <button className="text-primary hover:text-primary/80 transition-colors">
            <Download className="w-3 h-3 inline mr-1" />
            Download CSV
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
