
"use client"

import React from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  size?: number;
}

export function Logo({ className, size = 40 }: LogoProps) {
  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_0_15px_rgba(0,255,102,0.4)]"
      >
        <defs>
          {/* Silver Chrome Gradient for the Circle */}
          <linearGradient id="chromeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F3F4F6" />
            <stop offset="30%" stopColor="#94A3B8" />
            <stop offset="60%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          
          {/* Neon Glow Filter */}
          <filter id="neonGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          {/* 3D Depth Shadow */}
          <filter id="innerShadow">
            <feOffset dx="2" dy="2" />
            <feGaussianBlur stdDeviation="2" result="offset-blur" />
            <feComposite operator="out" in="SourceGraphic" in2="offset-blur" result="inverse" />
            <feFlood floodColor="black" floodOpacity="0.5" result="color" />
            <feComposite operator="in" in="color" in2="inverse" result="shadow" />
            <feComposite operator="over" in="shadow" in2="SourceGraphic" />
          </filter>
        </defs>
        
        {/* Outer Shining Glass Circle */}
        <circle 
          cx="50" 
          cy="50" 
          r="46" 
          stroke="url(#chromeGradient)" 
          strokeWidth="3" 
          fill="rgba(31, 41, 55, 0.4)"
          className="backdrop-blur-sm"
        />
        
        {/* Decorative Inner Ring */}
        <circle 
          cx="50" 
          cy="50" 
          r="40" 
          stroke="rgba(0, 255, 102, 0.1)" 
          strokeWidth="1" 
          strokeDasharray="4 4"
        />

        {/* 3D Glowing Download Arrow */}
        <g filter="url(#neonGlow)">
          <path 
            d="M50 22V62M50 62L32 44M50 62L68 44" 
            stroke="#00FF66" 
            strokeWidth="7" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            filter="url(#innerShadow)"
          />
          <path 
            d="M28 75H72" 
            stroke="#00FF66" 
            strokeWidth="7" 
            strokeLinecap="round"
            filter="url(#innerShadow)"
          />
        </g>
        
        {/* Chrome Highlight Shine */}
        <path 
          d="M20 30C25 20 40 15 50 15" 
          stroke="white" 
          strokeOpacity="0.4" 
          strokeWidth="1.5" 
          strokeLinecap="round" 
        />
      </svg>
    </div>
  );
}
