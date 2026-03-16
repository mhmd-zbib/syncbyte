"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Settings,
  User,
  Bell,
  Palette,
  Shield,
  Lock,
  Mail,
  CheckCircle2,
  ChevronRight,
  AlertTriangle,
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuthStore } from "@/store/auth.store";
import { useAuthState } from "@/hooks/use-auth-state";

const NOTIFICATION_SETTINGS = [
  {
    id: "course_updates",
    title: "Course updates",
    description: "Get notified when a course you're enrolled in has new content",
    enabled: true,
  },
  {
    id: "new_courses",
    title: "New courses",
    description: "Receive recommendations for courses based on your interests",
    enabled: false,
  },
  {
    id: "instructor_news",
    title: "Instructor announcements",
    description: "Notifications from instructors of courses you've enrolled in",
    enabled: true,
  },
  {
    id: "marketing",
    title: "Promotions & offers",
    description: "Special offers, discounts, and platform updates",
    enabled: false,
  },
];

function ToggleSwitch({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        enabled ? "bg-primary" : "bg-muted-foreground/30"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
          enabled ? "translate-x-4" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

export function SettingsPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { userId } = useAuthState();
  const [showPassword, setShowPassword] = useState(false);
  const [notifications, setNotifications] = useState(NOTIFICATION_SETTINGS);

  useEffect(() => {
    if (!isAuthenticated) router.replace("/login");
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  function toggleNotification(id: string, val: boolean) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, enabled: val } : n))
    );
  }

  return (
    <div className="min-h-screen bg-background pt-14">
      <Separator />
      <div className="mx-auto max-w-4xl px-6 py-8 space-y-8">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Settings className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Settings</h1>
            <p className="text-muted-foreground text-xs mt-0.5">
              Manage your account preferences and security
            </p>
          </div>
        </div>

        <Tabs defaultValue="account">
          <TabsList className="mb-6 h-9 border border-border bg-muted/40 p-1 rounded-xl">
            <TabsTrigger value="account" className="gap-1.5 text-xs rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <User className="h-3.5 w-3.5" />
              Account
            </TabsTrigger>
            <TabsTrigger value="security" className="gap-1.5 text-xs rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Lock className="h-3.5 w-3.5" />
              Security
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-1.5 text-xs rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Bell className="h-3.5 w-3.5" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="appearance" className="gap-1.5 text-xs rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Palette className="h-3.5 w-3.5" />
              Appearance
            </TabsTrigger>
          </TabsList>

          {/* ── Account tab ─────────────────────────────────────── */}
          <TabsContent value="account" className="space-y-5">
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="text-sm">Profile information</CardTitle>
                <CardDescription className="text-xs">
                  Update your display name and public profile information.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="first-name" className="text-xs">First name</Label>
                    <Input id="first-name" placeholder="First name" className="h-9" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="last-name" className="text-xs">Last name</Label>
                    <Input id="last-name" placeholder="Last name" className="h-9" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="headline" className="text-xs">Headline</Label>
                  <Input
                    id="headline"
                    placeholder="e.g. Senior Software Engineer at Acme"
                    className="h-9"
                  />
                  <p className="text-xs text-muted-foreground">
                    Appears on your profile and next to your reviews.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="bio" className="text-xs">Bio</Label>
                  <textarea
                    id="bio"
                    placeholder="Tell the community a bit about yourself..."
                    rows={4}
                    className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none leading-relaxed"
                  />
                </div>
                <Button size="sm" disabled className="gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Save changes
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="text-sm">Account details</CardTitle>
                <CardDescription className="text-xs">
                  Your email address and unique account identifier.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5" />
                    Email address
                  </Label>
                  <div className="flex items-center gap-2">
                    <Input
                      value=""
                      readOnly
                      placeholder="Your email address"
                      className="h-9 max-w-sm"
                    />
                    <Badge variant="secondary" className="text-[10px]">Verified</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Email editing coming soon.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Account ID</Label>
                  <Input
                    value={userId ?? ""}
                    readOnly
                    className="h-9 max-w-sm font-mono text-xs bg-muted/50"
                  />
                  <p className="text-xs text-muted-foreground">
                    Unique identifier for your account. Cannot be changed.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-destructive/30 bg-destructive/[0.02]">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2 text-destructive">
                  <AlertTriangle className="h-4 w-4" />
                  Danger zone
                </CardTitle>
                <CardDescription className="text-xs">
                  These actions are permanent and cannot be undone.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl border border-destructive/20">
                  <div>
                    <p className="text-sm font-medium">Delete account</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Permanently remove your account and all associated data.
                    </p>
                  </div>
                  <Button variant="destructive" size="sm" disabled>
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Security tab ─────────────────────────────────────── */}
          <TabsContent value="security" className="space-y-5">
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="text-sm">Change password</CardTitle>
                <CardDescription className="text-xs">
                  Ensure your account stays secure with a strong password.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="current-password" className="text-xs">Current password</Label>
                  <div className="relative max-w-sm">
                    <Input
                      id="current-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter current password"
                      className="h-9 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-password" className="text-xs">New password</Label>
                  <Input
                    id="new-password"
                    type="password"
                    placeholder="At least 8 characters"
                    className="h-9 max-w-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="confirm-password" className="text-xs">Confirm new password</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    placeholder="Repeat new password"
                    className="h-9 max-w-sm"
                  />
                </div>
                <Button size="sm" disabled className="gap-2">
                  <Lock className="h-3.5 w-3.5" />
                  Update password
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="text-sm">Active sessions</CardTitle>
                <CardDescription className="text-xs">
                  Devices that are currently signed into your account.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                      <Shield className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Current session</p>
                      <p className="text-xs text-muted-foreground">Browser · Active now</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-[10px] text-emerald-600 bg-emerald-500/10 border-emerald-500/20">
                    Active
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Notifications tab ────────────────────────────────── */}
          <TabsContent value="notifications" className="space-y-5">
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="text-sm">Email notifications</CardTitle>
                <CardDescription className="text-xs">
                  Manage which emails you receive from SyncByte.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-0 divide-y divide-border">
                {notifications.map((setting) => (
                  <div key={setting.id} className="flex items-center justify-between py-4">
                    <div>
                      <p className="text-sm font-medium">{setting.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 max-w-sm">
                        {setting.description}
                      </p>
                    </div>
                    <ToggleSwitch
                      enabled={setting.enabled}
                      onChange={(v) => toggleNotification(setting.id, v)}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="text-sm">Push notifications</CardTitle>
                <CardDescription className="text-xs">
                  In-app and browser notifications.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <Bell className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Browser notifications</p>
                      <p className="text-xs text-muted-foreground">Get alerts in your browser</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" className="gap-1.5">
                    Enable
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Appearance tab ───────────────────────────────────── */}
          <TabsContent value="appearance" className="space-y-5">
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="text-sm">Theme</CardTitle>
                <CardDescription className="text-xs">
                  Choose your preferred color mode for the interface.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
                  <div>
                    <p className="text-sm font-medium">Color mode</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Switch between light and dark appearance.
                    </p>
                  </div>
                  <ThemeToggle />
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="text-sm">Display preferences</CardTitle>
                <CardDescription className="text-xs">
                  Customize your learning experience.
                </CardDescription>
              </CardHeader>
              <CardContent className="divide-y divide-border">
                {[
                  {
                    title: "Compact mode",
                    description: "Show more content with reduced spacing",
                    enabled: false,
                  },
                  {
                    title: "Autoplay videos",
                    description: "Automatically play the next lesson",
                    enabled: true,
                  },
                  {
                    title: "Show captions by default",
                    description: "Enable subtitles on video lessons",
                    enabled: false,
                  },
                ].map(({ title, description, enabled }) => (
                  <div key={title} className="flex items-center justify-between py-4">
                    <div>
                      <p className="text-sm font-medium">{title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
                    </div>
                    <ToggleSwitch enabled={enabled} onChange={() => {}} />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
