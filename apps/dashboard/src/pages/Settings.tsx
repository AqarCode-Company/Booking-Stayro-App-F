import { User, Bell, Shield, Palette, Globe, CreditCard, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DepthCard, DepthCardContent, DepthCardHeader, DepthCardTitle, DepthCardDescription } from "@/components/ui/depth-card";
import { Switch } from "@/components/ui/switch";

const settingsSections = [
  {
    id: "profile",
    icon: User,
    title: "Profile Settings",
    description: "Manage your account information",
  },
  {
    id: "notifications",
    icon: Bell,
    title: "Notifications",
    description: "Configure alert preferences",
  },
  {
    id: "security",
    icon: Shield,
    title: "Security",
    description: "Password and authentication",
  },
  {
    id: "appearance",
    icon: Palette,
    title: "Appearance",
    description: "Customize the interface",
  },
  {
    id: "language",
    icon: Globe,
    title: "Language & Region",
    description: "Set your locale preferences",
  },
  {
    id: "billing",
    icon: CreditCard,
    title: "Billing",
    description: "Manage subscription and payments",
  },
];

export default function Settings() {
  return (
    <div className="space-y-6 max-w-4xl">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your account and preferences</p>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {settingsSections.map((section, index) => (
          <DepthCard
            key={section.id}
            className={cn("cursor-pointer animate-fade-in")}
            style={{ animationDelay: `${index * 50}ms` } as React.CSSProperties}
          >
            <DepthCardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-primary/10">
                  <section.icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{section.title}</h3>
                  <p className="text-sm text-muted-foreground">{section.description}</p>
                </div>
              </div>
            </DepthCardContent>
          </DepthCard>
        ))}
      </div>

      {/* Notifications Preview */}
      <DepthCard>
        <DepthCardHeader>
          <DepthCardTitle>Notification Preferences</DepthCardTitle>
          <DepthCardDescription>Choose what you want to be notified about</DepthCardDescription>
        </DepthCardHeader>
        <DepthCardContent>
          <div className="space-y-4">
            {[
              { label: "New lead notifications", description: "Get notified when new leads are assigned", enabled: true },
              { label: "Deal updates", description: "Updates on deal progress and status changes", enabled: true },
              { label: "Appointment reminders", description: "Reminders before scheduled appointments", enabled: true },
              { label: "Weekly reports", description: "Receive weekly performance summaries", enabled: false },
              { label: "Marketing emails", description: "Tips and product updates", enabled: false },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between p-4 rounded-xl hover:bg-muted/50 transition-colors">
                <div>
                  <p className="font-medium text-foreground">{item.label}</p>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
                <Switch defaultChecked={item.enabled} />
              </div>
            ))}
          </div>
        </DepthCardContent>
      </DepthCard>

      {/* Help */}
      <DepthCard gradient>
        <DepthCardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-xl bg-primary/10">
              <HelpCircle className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">Need Help?</h3>
              <p className="text-sm text-muted-foreground">
                Contact our support team or browse the documentation
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="rounded-xl">
                Documentation
              </Button>
              <Button className="btn-primary-gradient rounded-xl">
                Contact Support
              </Button>
            </div>
          </div>
        </DepthCardContent>
      </DepthCard>
    </div>
  );
}
