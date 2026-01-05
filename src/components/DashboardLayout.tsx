import React, { useState } from "react";
import { SidebarProvider } from "./ui/sidebar";
import { AdminSidebar } from "./AdminSidebar";
import { Dashboard } from "./Dashboard";
import { UserManagement } from "./UserManagement";
import { IconManagement } from "./IconManagement";
import { TransactionManagement } from "./TransactionManagement";
import { JobManagement } from "./JobManagement";
import { AccessControl } from "./AccessControl";
import { PlatformSettings } from "./PlatformSettings";
import { Reports } from "./Reports";
import { ReviewManagement } from "./ReviewManagement";
import { PayoutManagement } from "./PayoutManagement";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import iconLogo from '../assets/297484e27c0429db282ae4e56c428364192b1fce.png';
import { LogOut } from "lucide-react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { useAuthStore } from "../store/auth";
import { toast } from "sonner";
import { UserProfile } from "./UserProfile";

type UserRole = 'employee' | 'manager' | 'admin';
type ActiveSection = 'dashboard' | 'users' | 'icons' | 'jobs' | 'transactions' | 'payouts' | 'reviews' | 'reports' | 'settings' | 'access';

export function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ userId?: string }>();
  const { logout } = useAuthStore();
  const [activeSection, setActiveSection] = useState<ActiveSection>('dashboard');
  const [userRole, setUserRole] = useState<UserRole>('admin');
  const [currentUser] = useState({
    name: "Admin User",
    email: "admin@iconapp.com",
    avatar: ""
  });

  // Update active section based on route
  React.useEffect(() => {
    const segments = location.pathname.split('/').filter(Boolean);
    const primary = segments[0] || 'dashboard';
    const allowedSections: ActiveSection[] = ['dashboard','users','icons','jobs','transactions','payouts','reviews','reports','settings','access'];
    if (allowedSections.includes(primary as ActiveSection)) {
      setActiveSection(primary as ActiveSection);
    } else {
      setActiveSection('dashboard');
    }
  }, [location.pathname]);

  const handleSectionChange = (section: ActiveSection) => {
    setActiveSection(section);
    navigate(`/${section}`);
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login', { replace: true });
  };

  const isUserDetailsRoute = location.pathname.startsWith('/users/') && Boolean(params.userId);
  const renderActiveSection = () => {
    if (isUserDetailsRoute && params.userId) {
      return <UserProfile userId={params.userId} onBack={() => navigate('/users')} />;
    }
    switch (activeSection) {
      case 'dashboard':
        return <Dashboard />;
      case 'users':
        return <UserManagement />;
      case 'icons':
        return <IconManagement />;
      case 'jobs':
        return <JobManagement />;
      case 'transactions':
        return <TransactionManagement />;
      case 'payouts':
        return <PayoutManagement />;
      case 'reviews':
        return <ReviewManagement />;
      case 'reports':
        return <Reports />;
      case 'settings':
        return <PlatformSettings />;
      case 'access':
        return <AccessControl />;
      default:
        return <Dashboard />;
    }
  };

  const getRoleBadge = (role: UserRole) => {
    const roleColors = {
      employee: "bg-blue-100 text-blue-800 hover:bg-blue-100",
      manager: "bg-purple-100 text-purple-800 hover:bg-purple-100",
      admin: "bg-red-100 text-red-800 hover:bg-red-100"
    };
    return (
      <Badge className={roleColors[role]}>
        {role.charAt(0).toUpperCase() + role.slice(1)}
      </Badge>
    );
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar 
          activeSection={activeSection}
          onSectionChange={(section) => handleSectionChange(section as ActiveSection)}
          userRole={userRole}
        />
        
        <div className="flex-1 flex flex-col">
          {/* Top Header */}
          <header className="border-b bg-white px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <img 
                  src={iconLogo} 
                  alt="ICON" 
                  className="h-8 w-auto"
                />
                {/* Role Switcher for Demo */}
                <Select value={userRole} onValueChange={(value: UserRole) => setUserRole(value)}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employee">Employee</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={currentUser.avatar} />
                    <AvatarFallback>
                      {currentUser.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden md:block">
                    <div className="text-sm font-medium">{currentUser.name}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-2">
                      {currentUser.email}
                      {getRoleBadge(userRole)}
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 p-6 bg-gray-50">
            {renderActiveSection()}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

