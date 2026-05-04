"use client"

import React from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  size?: number;
}

export function Logo({ className, size = 32 }: LogoProps) {
  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="chromeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="30%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
          
          <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        
        <circle 
          cx="50" 
          cy="50" 
          r="46" 
          stroke="url(#chromeGradient)" 
          strokeWidth="3" 
          fill="rgba(255, 255, 255, 0.05)"
        />
        
        <g filter="url(#neonGlow)">
          <path 
            d="M50 25V60M50 60L35 45M50 60L65 45" 
            stroke="#00CC52" 
            strokeWidth="8" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          />
          <path 
            d="M30 75H70" 
            stroke="#00CC52" 
            strokeWidth="8" 
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}