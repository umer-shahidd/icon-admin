import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Slider } from "./ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { 
  Settings, 
  CreditCard, 
  DollarSign, 
  Clock, 
  Bell,
  Mail,
  Shield,
  Globe,
  Save,
  AlertCircle
} from "lucide-react";

export function PlatformSettings() {
  const [eliteCommissionRate, setEliteCommissionRate] = useState([25]);
  const [trustedCommissionRate, setTrustedCommissionRate] = useState([30]);
  const [risingCommissionRate, setRisingCommissionRate] = useState([35]);
  const [autoPayoutEnabled, setAutoPayoutEnabled] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Platform Settings</h1>
          <p className="text-muted-foreground">Configure system-wide platform settings</p>
        </div>
        <Button>
          <Save className="h-4 w-4 mr-2" />
          Save All Changes
        </Button>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="booking">Booking</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Platform Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Support Email</Label>
                  <Input defaultValue="support@iconapp.com" />
                </div>
                <div>
                  <Label>Platform Description</Label>
                  <Textarea 
                    defaultValue="On-demand photography services platform connecting clients with professional photographers"
                    rows={3}
                  />
                </div>
                <div>
                  <Label>Time Zone</Label>
                  <Select defaultValue="UTC-8">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UTC-8">Pacific Time (UTC-8)</SelectItem>
                      <SelectItem value="UTC-5">Eastern Time (UTC-5)</SelectItem>
                      <SelectItem value="UTC+0">Greenwich Mean Time (UTC+0)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Commission Rates by ICON Tier</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className="bg-purple-100 text-purple-800">Elite ICON</Badge>
                    <Label>Commission Rate</Label>
                  </div>
                  <div className="px-4 py-2">
                    <Slider
                      value={eliteCommissionRate}
                      onValueChange={setEliteCommissionRate}
                      max={50}
                      min={10}
                      step={1}
                    />
                    <div className="flex justify-between text-sm text-muted-foreground mt-1">
                      <span>10%</span>
                      <span className="font-medium">{eliteCommissionRate[0]}%</span>
                      <span>50%</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className="bg-blue-100 text-blue-800">Trusted ICON</Badge>
                    <Label>Commission Rate</Label>
                  </div>
                  <div className="px-4 py-2">
                    <Slider
                      value={trustedCommissionRate}
                      onValueChange={setTrustedCommissionRate}
                      max={50}
                      min={10}
                      step={1}
                    />
                    <div className="flex justify-between text-sm text-muted-foreground mt-1">
                      <span>10%</span>
                      <span className="font-medium">{trustedCommissionRate[0]}%</span>
                      <span>50%</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className="bg-green-100 text-green-800">Rising ICON</Badge>
                    <Label>Commission Rate</Label>
                  </div>
                  <div className="px-4 py-2">
                    <Slider
                      value={risingCommissionRate}
                      onValueChange={setRisingCommissionRate}
                      max={50}
                      min={10}
                      step={1}
                    />
                    <div className="flex justify-between text-sm text-muted-foreground mt-1">
                      <span>10%</span>
                      <span className="font-medium">{risingCommissionRate[0]}%</span>
                      <span>50%</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t space-y-4">
                  <div>
                    <Label>Minimum Booking Amount</Label>
                    <Input defaultValue="50" type="number" />
                  </div>
                  <div>
                    <Label>Currency</Label>
                    <Select defaultValue="USD">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD - US Dollar</SelectItem>
                        <SelectItem value="EUR">EUR - Euro</SelectItem>
                        <SelectItem value="GBP">GBP - British Pound</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="payments" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Stripe Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Stripe Publishable Key</Label>
                  <Input 
                    type="password" 
                    defaultValue="pk_test_xxxxxxxxxxxxxxxxxxxxxxxx"
                    placeholder="pk_live_..."
                  />
                </div>
                <div>
                  <Label>Stripe Secret Key</Label>
                  <Input 
                    type="password" 
                    defaultValue="sk_test_xxxxxxxxxxxxxxxxxxxxxxxx"
                    placeholder="sk_live_..."
                  />
                </div>
                <div>
                  <Label>Webhook Endpoint Secret</Label>
                  <Input 
                    type="password" 
                    defaultValue="whsec_xxxxxxxxxxxxxxxxxxxxxxxx"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="test-mode" defaultChecked />
                  <Label htmlFor="test-mode">Test Mode</Label>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Payout Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch 
                    id="auto-payout" 
                    checked={autoPayoutEnabled}
                    onCheckedChange={setAutoPayoutEnabled}
                  />
                  <Label htmlFor="auto-payout">Automatic Payouts</Label>
                </div>
                <div>
                  <Label>Payout Schedule</Label>
                  <Select defaultValue="weekly">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Minimum Payout Amount</Label>
                  <Input defaultValue="25" type="number" />
                </div>
                <div>
                  <Label>Payout Processing Fee</Label>
                  <Input defaultValue="0.25" type="number" step="0.01" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Push Notifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>New Booking Notifications</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Payment Completed</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label>ICON Application Updates</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label>System Maintenance Alerts</Label>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Email Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>SMTP Host</Label>
                  <Input defaultValue="smtp.gmail.com" />
                </div>
                <div>
                  <Label>SMTP Port</Label>
                  <Input defaultValue="587" type="number" />
                </div>
                <div>
                  <Label>From Email</Label>
                  <Input defaultValue="noreply@iconapp.com" />
                </div>
                <div>
                  <Label>From Name</Label>
                  <Input defaultValue="ICON Platform" />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="email-enabled" defaultChecked />
                  <Label htmlFor="email-enabled">Enable Email Notifications</Label>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="booking" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Booking Rules
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Minimum Advance Booking (hours)</Label>
                  <Input defaultValue="2" type="number" />
                </div>
                <div>
                  <Label>Maximum Advance Booking (days)</Label>
                  <Input defaultValue="90" type="number" />
                </div>
                <div>
                  <Label>Cancellation Window (hours)</Label>
                  <Input defaultValue="24" type="number" />
                </div>
                <div>
                  <Label>Auto-Accept Threshold (ICON rating)</Label>
                  <Input defaultValue="4.5" type="number" step="0.1" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Booking Categories</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Active Categories</Label>
                  <div className="flex flex-wrap gap-2">
                    <Badge>Hanging Out</Badge>
                    <Badge>Lifestyle</Badge>
                    <Badge>Social Media Content</Badge>
                    <Badge>Travel & Tourism</Badge>
                  </div>
                </div>
                <div>
                  <Label>Default Session Duration (minutes)</Label>
                  <Input defaultValue="60" type="number" />
                </div>
                <div>
                  <Label>Buffer Time Between Bookings (minutes)</Label>
                  <Input defaultValue="30" type="number" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Authentication
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Two-Factor Authentication Required</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Password Complexity Requirements</Label>
                  <Switch defaultChecked />
                </div>
                <div>
                  <Label>Session Timeout (minutes)</Label>
                  <Input defaultValue="60" type="number" />
                </div>
                <div>
                  <Label>Max Login Attempts</Label>
                  <Input defaultValue="5" type="number" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Privacy & Data</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Data Retention (days)</Label>
                  <Input defaultValue="365" type="number" />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Cookie Consent Required</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Analytics Tracking</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label>GDPR Compliance Mode</Label>
                  <Switch />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="maintenance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                System Maintenance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h3 className="font-medium">Maintenance Mode</h3>
                  <p className="text-sm text-muted-foreground">
                    Enable to show maintenance page to users
                  </p>
                </div>
                <Switch 
                  checked={maintenanceMode}
                  onCheckedChange={setMaintenanceMode}
                />
              </div>

              {maintenanceMode && (
                <div className="space-y-4 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                  <div>
                    <Label>Maintenance Message</Label>
                    <Textarea 
                      defaultValue="We're currently performing scheduled maintenance to improve your experience. We'll be back shortly!"
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label>Estimated Completion Time</Label>
                    <Input type="datetime-local" />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Database Backup Frequency</Label>
                  <Select defaultValue="daily">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Log Retention (days)</Label>
                  <Input defaultValue="30" type="number" />
                </div>
              </div>

              <Button variant="outline" className="w-full">
                Run System Health Check
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}