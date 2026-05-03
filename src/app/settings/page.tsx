
"use client"

import React from 'react';
import { Bell, HardDrive, Info, Share2, Palette, Shield } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

export default function SettingsPage() {
  const settingsGroups = [
    {
      title: "GENERAL",
      items: [
        { label: "Daily Reminders", icon: Bell, type: "switch", defaultChecked: true },
        { label: "Auto-Save Media", icon: Shield, type: "switch", defaultChecked: false },
        { label: "Dark Mode", icon: Palette, type: "switch", defaultChecked: true, disabled: true },
      ]
    },
    {
      title: "STORAGE",
      items: [
        { label: "Clear Cache", icon: HardDrive, type: "action" },
        { label: "Storage Location", icon: Info, type: "action", value: "/internal/status_saver" },
      ]
    },
    {
      title: "ABOUT",
      items: [
        { label: "Share App", icon: Share2, type: "action" },
        { label: "App Version", icon: Info, type: "action", value: "v2.5.0-beta" },
      ]
    }
  ];

  return (
    <div className="pb-32 px-6 max-w-4xl mx-auto min-h-screen">
      <header className="mb-8 mt-4">
        <h1 className="text-3xl font-bold tracking-tighter uppercase">SETTINGS</h1>
        <p className="text-muted-foreground text-sm uppercase tracking-widest">Configuration Matrix</p>
      </header>

      <div className="space-y-8">
        {settingsGroups.map((group, i) => (
          <div key={i} className="animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
            <h3 className="text-[10px] font-bold text-primary tracking-[0.3em] mb-4 ml-1 uppercase">{group.title}</h3>
            <div className="glass rounded-[2rem] overflow-hidden divide-y divide-white/5 border border-white/5">
              {group.items.map((item, j) => (
                <div key={j} className="flex items-center justify-between p-5 hover:bg-white/5 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className="p-2 glass rounded-xl text-muted-foreground group-hover:text-primary transition-colors">
                      <item.icon className="w-5 h-5" />
                    </div>
                    <span className="font-medium text-sm">{item.label}</span>
                  </div>
                  {item.type === "switch" ? (
                    <Switch defaultChecked={item.defaultChecked} disabled={item.disabled} />
                  ) : (
                    <span className="text-xs text-muted-foreground uppercase tracking-widest">{item.value || ""}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 text-center text-[10px] text-muted-foreground tracking-[0.3em] uppercase">
        System Protocol v2.5.0
      </div>
    </div>
  );
}
