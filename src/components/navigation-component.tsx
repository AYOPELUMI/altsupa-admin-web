import { useGetAllChannelsApi } from "@/app/(auth)/channels/api/get-all-channels";
import useAuthStore from "@/store/auth";
import {
  ChevronDown,
  ChevronRight,
  Home,
  Users,
  Settings,
  CreditCard,
  Building2,
  CalendarDays,
  Smartphone,
  ShoppingCart,
  Tags,
  Bell,
  UserCheck,
  LayoutGrid,
  NotebookPen,
  CheckCheckIcon,
  UserRoundPlusIcon,
  LogsIcon,
  Users2,
  FileUp,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";

const Logo = "/logo/altbank-optimized.png";

export default function Navigation({ isMenuOpen }: { isMenuOpen: boolean }) {
  type NavItem = {
    label: string;
    icon: React.ReactNode;
    permissions: string[];
    children?: { href: string; label: string; permissions: string[] }[];
    href?: string;
  };
  const pathname = usePathname();
  const allChannels = useGetAllChannelsApi({ pageSize: 100 });

  const { user, permissions: userPermissions } = useAuthStore();

  const isActive = useCallback((path: string) => pathname === path, [pathname]);


  // Check if the user has any of the permissions for a route
  const hasPermissionForRoute = (permissions: string[]) => {
    return permissions.every(perm =>
      userPermissions.some(userPerm =>
        userPerm.includes(perm)
      )
    );
  };

  // const hasPermissionForRoute = (permissions: string[]) => {
  //   return true;
  // };

  const getChannelSubmenuItems = () => {
    if (!allChannels.data?.data) return [];

    return allChannels.data.data.filter((channel) =>
      channel.isCartable
    )
      .map((channel: any) => ({
        href: `/products/channel/${channel?.slug?.toLocaleLowerCase()}`,
        label: `${channel.name} Products`,
        permissions: [`read_product:${channel?.slug?.toLocaleLowerCase().toLocaleLowerCase()}`],
      }))
      ;
  };

  const navItems: NavItem[] = [
    {
      label: "Dashboard",
      href: "/home",
      icon: <Home />,
      permissions: [],
    },
    {
      label: "Facility Requests",
      icon: <CreditCard />,
      // permissions: ["read_loanapplication:all", ...(allChannels?.data?.data ?? []).map((channel) => (`read_loanapplication:${channel?.name?.toLocaleLowerCase().trim().replace(/\s+/g, "-")}`))],
      permissions: [],
      children: [{
        href: `/facility-requests`,
        label: "All Requests",
        permissions: ["read_loanapplication:all"],
      }, {
        href: `/facility-requests/my-requests`,
        label: "My Requests",
        permissions: ["read_loanapplication:by-creator"],
      }, ...(allChannels?.data?.data ?? []).map((channel) => ({

        href: `/facility-requests/channel/${encodeURIComponent(channel?.slug?.toLocaleLowerCase())}?channelId=${channel.id}`,
        label: channel.name,
        permissions: [`read_loanapplication:${channel?.slug?.toLocaleLowerCase().trim().replace(/\s+/g, "-")}`],
      }
      ))]

    },
    {
      label: "Manual Payment Approvals",
      icon: <UserCheck />,
      permissions: ["read_repaymentschedule:pending-approval"],
      href: "/admin-approvals",
      children: [

        // {
        //   href: "/admin-approvals/altdrive",
        //   label: "Altdrive Approvals",
        //   permissions: [],
        // },
        // {
        //   href: "/admin-approvals/altpower",
        //   label: "Altpower Approvals",
        //   permissions: [],
        // },
        // {
        //   href: "/admin-approvals/salary-advance",
        //   label: "Salary Advance Approvals",
        //   permissions: [],
        // },
        // {
        //   href: "/admin-approvals/altmobile",
        //   label: "Altmobile Approvals",
        //   permissions: [],
        // },
        // {
        //   href: "/admin-approvals/wakeel-business-advance",
        //   label: "Wakeel Business Approvals",
        //   permissions: [],
        // },
      ],
    },
    {
      label: "Repayments",
      icon: <CalendarDays />,
      permissions: [],
      children: [
        {

          href: "/repayments",
          label: "Repayment Calendar",
          permissions: [],
        }
        , {

          href: "/repayments/table",
          label: "Repayment Table",
          permissions: [],
        }
      ]
    },
    // {
    //   label: "Historical Imports",
    //   href: "/facility-imports",
    //   icon: <FileUp />,
    //   permissions: [],
    // },
    {
      label: "Credit Checks",
      href: "/credit-checks",
      icon: <CheckCheckIcon />,
      permissions: ["read_creditcheck:getall"],
    },
    {
      label: "Referrals",
      href: "/referrals",
      icon: <UserRoundPlusIcon />,
      permissions: ["read_referral:getall"],
    },
    // {
    //   label: "RRULE",
    //   href: "/rrule-example",
    //   icon: <CheckCheckIcon />,
    //   permissions: [],
    // },
    {
      label: "Channels",
      href: "/channels",
      icon: <LayoutGrid />,
      permissions: ["read_channels:getall"],
    },
    {
      label: "Relationship Manager",
      href: "/relation-manager",
      icon: <Users2 />,
      permissions: ["read_relationmanager:my-users"],
    },
    {
      label: "Vendors",
      icon: <Building2 />,
      permissions: ["read_vendor:all"],
      children: [
        { href: "/vendors", label: "All Vendors", permissions: ["read_vendor:all"] },
        { href: "/vendors/create", label: "Add New Vendor", permissions: ["create_vendor:create"] },
        // { href: "/vendors/active", label: "Active Vendors", permissions: [] },
        // {
        //   href: "/vendors/inactive",
        //   label: "Inactive Vendors",
        //   permissions: [],
        // },
      ],
    },
    {
      label: "App Users",
      icon: <Smartphone />,
      permissions: ["read_users:app-users"],
      children: [
        { href: "/app-users", label: "All Users", permissions: [] },
        {
          href: "/app-users/verified?filters=emailVerified&&value=true",
          label: "Verified Users",
          permissions: [],
        },
        {
          href: "/app-users/pending?filters=emailVerified&&value=false",
          label: "Pending Verification",
          permissions: [],
        },
        {
          href: "/app-users/suspended?filters=isActive&&value=false",
          label: "Suspended Users",
          permissions: [],
        },
        {
          href: "/bank-credit-limit-assignments",
          label: "Bank Limit Approvals",
          permissions: ["read_bankcreditlimitassignments:getall"],
        },
      ],
    },
    {
      label: "Products",
      icon: <ShoppingCart />,
      // permissions: ["read_product:all", ...(allChannels?.data?.data ?? []).filter((channel) => channel.name.includes("alt"))
      //   .map((channel: any) => `read_product:${channel?.name?.toLocaleLowerCase().toLocaleLowerCase()}`
      //   )],
      permissions: [],
      children: [
        { href: "/products", label: "All Products", permissions: ["read_product:all"] },
        // Dynamic channel items will be inserted here
        ...getChannelSubmenuItems(),
      ],
    },
    {
      label: "Configuration",
      icon: <Settings />,
      permissions: ["read_appsettings:getall", "read_category:all", "read_tag:getallasync"],
      children: [
        {
          href: "/configuration/categories",
          label: "Product Categories",
          permissions: ["read_category:all"],
        },
        { href: "/configuration/tags", label: "Tags", permissions: ["read_tag:getallasync"] },
        {
          href: "/configuration/settings",
          label: "System Settings",
          permissions: ["read_appsettings:getall"],
        },
        {
          href: "/configuration/settings/wallet",
          label: "Central Wallet",
          permissions: ["read_virtualwallet:getwallet"],
        },
        {
          href: "/configuration/credit-policy",
          label: "Credit Policy",
          permissions: [],
        }
      ],
    },
    {
      label: "Notifications",
      href: "/notifications",
      icon: <Bell />,
      permissions: [],
    },
    {
      label: "User Management",
      href: "/user-management",
      icon: <Users />,
      permissions: ["read_users:getall", "read_roles:getallroles", "read_permissions"],
    },
    {
      label: "Audit Logs",
      href: "/audit-logs",
      icon: <LogsIcon />,
      permissions: ["read_auditlogs:getall"],
    },
    {
      label: "Payments",
      href: "/transaction",
      icon: <NotebookPen />,
      permissions: ["read_payment:getallpayments"],
    },
  ];
  // Track which menu is open
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <>
      {isMenuOpen && (
        <div
          className={`flex flex-col h-screen px-4 py-6 space-y-4 text-sm font-medium text-black bg-white shadow-lg rounded-r-2xl transition-all duration-300
            ${!isMenuOpen ? "w-16" : "w-[20vw] lg:w-1/5"}`}
        >
          {/* Logo section static at top */}
          <div className="flex items-center justify-between flex-shrink-0">
            <Link href={`/home`} className="px-4">
              <Image
                src={Logo}
                alt="logo"
                width={!isMenuOpen ? 50 : 100}
                height={!isMenuOpen ? 35 : 70}
                priority
              />
            </Link>
          </div>

          {/* Navigation items scrollable in middle */}
          <div className="flex-1 overflow-y-auto">
            <div
              className={`md:block ${isMenuOpen ? "block" : "hidden"
                } space-y-3`}
            >
              {navItems.map(
                (item, idx) =>
                  hasPermissionForRoute(item.permissions) && (
                    <li key={item.label} className="mb-2">
                      {item.href ? (
                        <Link
                          href={item.href}
                          className={`flex items-center w-full px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors ${openIdx === idx ? "bg-gray-100" : ""
                            }`}
                          style={{ textDecoration: "none", color: "black" }}
                          aria-current={
                            isActive(item.href) ? "page" : undefined
                          }
                        >
                          <span className="mr-2">{item.icon}</span>
                          <span className="flex-1 text-left">{item.label}</span>
                          {item.children &&
                            item.children.length > 0 &&
                            (openIdx === idx ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            ))}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          className={`flex items-center w-full px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors ${openIdx === idx ? "bg-gray-100" : ""
                            }`}
                          onClick={() =>
                            setOpenIdx(openIdx === idx ? null : idx)
                          }
                        >
                          <span className="mr-2">{item.icon}</span>
                          <span className="flex-1 text-left">{item.label}</span>
                          {item.children &&
                            item.children.length > 0 &&
                            (openIdx === idx ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            ))}
                        </button>
                      )}
                      {openIdx === idx && item.children && (
                        <ul className="ml-8 mt-1">
                          {item.children.map(
                            (sub) =>
                              hasPermissionForRoute(sub.permissions) && (
                                <li key={sub.href}>
                                  <Link
                                    href={sub.href}
                                    className="block px-3 py-1 rounded hover:bg-gray-200 text-black"
                                  >
                                    {sub.label}
                                  </Link>
                                </li>
                              )
                          )}
                        </ul>
                      )}
                    </li>
                  )
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
