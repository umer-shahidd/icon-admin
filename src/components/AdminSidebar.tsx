import React from "react";
import { 
  BarChart3, 
  Users, 
  Camera, 
  CreditCard, 
  Calendar, 
  Settings, 
  Shield,
  DollarSign,
  Star,
  FileText
} from "lucide-react";
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "./ui/sidebar";
import iconLogo from '../assets/297484e27c0429db282ae4e56c428364192b1fce.png';

interface AdminSidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  userRole: 'employee' | 'manager' | 'admin';
}

export function AdminSidebar({ activeSection, onSectionChange, userRole }: AdminSidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3, roles: ['employee', 'manager', 'admin'] },
    { id: 'users', label: 'Users', icon: Users, roles: ['employee', 'manager', 'admin'] },
    { id: 'icons', label: 'ICONs (Photographers)', icon: Camera, roles: ['employee', 'manager', 'admin'] },
    { id: 'jobs', label: 'Jobs & Bookings', icon: Calendar, roles: ['employee', 'manager', 'admin'] },
    { id: 'transactions', label: 'Transactions', icon: CreditCard, roles: ['manager', 'admin'] },
    { id: 'payouts', label: 'Payouts', icon: DollarSign, roles: ['manager', 'admin'] },
    { id: 'reviews', label: 'Reviews & Ratings', icon: Star, roles: ['employee', 'manager', 'admin'] },
    { id: 'reports', label: 'Reports', icon: FileText, roles: ['manager', 'admin'] },
    { id: 'settings', label: 'Platform Settings', icon: Settings, roles: ['admin'] },
    { id: 'access', label: 'Access Control', icon: Shield, roles: ['admin'] },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(userRole));

  return (
    <Sidebar>
      <SidebarHeader className="p-6">
        <div className="flex items-center gap-3">
          <img 
            src={iconLogo} 
            alt="ICON" 
            className="h-8 w-auto"
          />
          <div>
            <p className="text-sm text-muted-foreground">Admin Panel</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu className="px-4">
          {filteredItems.map((item) => (
            <SidebarMenuItem key={item.id}>
              <SidebarMenuButton
                onClick={() => onSectionChange(item.id)}
                isActive={activeSection === item.id}
                className="w-full justify-start"
              >
                <item.icon className="h-4 w-4 mr-3" />
                {item.label}
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}