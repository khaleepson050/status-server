"use client"

import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Globe, Mail, Github } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';

interface AboutScreenProps {
  onBack: () => void;
}

export function AboutScreen({ onBack }: AboutScreenProps) {
  return (
    <div className="px-5 max-w-4xl mx-auto min-h-screen flex flex-col pt-1">
      <div className="flex items-center gap-2 mb-4">
        <h2 className="text-base font-black tracking-tight">About us</h2>
      </div>

      <div className="flex flex-col items-center text-center mb-6">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mb-3"
        >
          <Logo size={60} />
        </motion.div>
        <h3 className="text-lg font-black mb-0.5">Status Server</h3>
        <p className="text-[8px] text-primary font-bold tracking-[0.4em] mb-2 uppercase">Neural Archive Pro</p>
        <p className="text-[10px] text-muted-foreground max-w-[200px] mx-auto leading-tight">
          The ultimate high-fidelity status preservation utility with advanced neural indexing.
        </p>
      </div>

      <div className="space-y-2">
        <section className="glass-card p-4 border-black/5">
          <div className="flex items-center gap-3 mb-1.5">
            <div className="p-1.5 glass rounded-lg text-primary">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
            <h4 className="font-bold text-[10px]">Our mission</h4>
          </div>
          <p className="text-[9px] text-muted-foreground leading-tight">
            We provide a seamless, ad-light experience for archiving digital memories with focus on privacy and speed.
          </p>
        </section>

        <div className="grid grid-cols-1 gap-2">
          <div className="glass-card p-4 border-black/5 flex items-center justify-between group cursor-pointer hover:bg-black/5 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-1.5 glass rounded-lg text-accent">
                <Globe className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10px] font-bold">Official website</span>
            </div>
            <span className="text-[8px] text-muted-foreground font-mono">www.statussrv.io</span>
          </div>

          <div className="glass-card p-4 border-black/5 flex items-center justify-between group cursor-pointer hover:bg-black/5 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-1.5 glass rounded-lg text-primary">
                <Mail className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10px] font-bold">Support email</span>
            </div>
            <span className="text-[8px] text-muted-foreground font-mono">nexus@support.com</span>
          </div>

          <div className="glass-card p-4 border-black/5 flex items-center justify-between group cursor-pointer hover:bg-black/5 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-1.5 glass rounded-lg text-muted-foreground">
                <Github className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10px] font-bold">Open source</span>
            </div>
            <span className="text-[8px] text-muted-foreground font-mono">v2.5.0-beta</span>
          </div>
        </div>
      </div>

      <div className="mt-auto py-6 text-center">
        <p className="text-[7px] text-muted-foreground font-bold tracking-[0.5em] uppercase">
          © 2024 Status Server Neural Labs
        </p>
      </div>
    </div>
  );
}
