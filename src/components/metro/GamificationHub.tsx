"use client";

import React from 'react';
import { BADGES } from '@/app/lib/metro-data';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Trophy, Flame, Target, Star, ChevronRight, Sparkles, Zap } from 'lucide-react';
import { ChallengeCard } from './ChallengeCard';
import { cn } from '@/lib/utils';

interface GamificationHubProps {
  points: number;
  streak: number;
}

const CHALLENGES = [
  { id: '1', title: 'Flow Master', description: 'Follow 3 consecutive AI wagon suggestions.', progress: 2, total: 3, reward: 150 },
  { id: '2', title: 'Peak Dodger', description: 'Travel during off-peak 5 times this week.', progress: 1, total: 5, reward: 300 },
];

export function GamificationHub({ points, streak }: GamificationHubProps) {
  const currentLevel = points < 500 ? 'Bronze' : points < 1500 ? 'Silver' : points < 5000 ? 'Gold' : 'Elite';
  const nextLevelPoints = points < 500 ? 500 : points < 1500 ? 1500 : 5000;
  const progress = (points / nextLevelPoints) * 100;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 pb-16">
      {/* Dynamic Player Rank Card */}
      <Card className="border-none shadow-2xl bg-slate-900 text-white overflow-hidden rounded-[3rem] relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full -mr-32 -mt-32 blur-[100px] animate-pulse" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/10 rounded-full -ml-24 -mb-24 blur-[80px]" />
        
        <CardContent className="p-8 relative z-10 space-y-8">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-accent animate-ping" />
                 <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40">Active Status</span>
              </div>
              <h2 className="text-4xl font-headline font-black tracking-tighter leading-none italic uppercase">{currentLevel} Rank</h2>
            </div>
            <div className="bg-white/10 backdrop-blur-xl p-5 rounded-[2.5rem] border border-white/20 shadow-2xl animate-float">
              <Trophy className="w-10 h-10 text-accent" />
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <div className="space-y-1">
                 <span className="text-[10px] font-black text-white/40 uppercase tracking-widest block">Total Progress</span>
                 <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black font-mono">{points}</span>
                    <span className="text-xs font-black text-white/30 uppercase tracking-tighter">/ {nextLevelPoints} XP</span>
                 </div>
              </div>
              <div className="bg-accent/20 text-accent px-3 py-1 rounded-full text-[10px] font-black uppercase border border-accent/20">
                Next: {currentLevel === 'Bronze' ? 'Silver' : 'Gold'}
              </div>
            </div>
            <Progress value={progress} className="h-4 bg-white/10 rounded-full" />
          </div>
        </CardContent>
      </Card>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="border-none shadow-xl bg-white rounded-[2rem] group hover:-translate-y-1 transition-all duration-500 cursor-pointer overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-orange-500/5 rounded-full -mr-8 -mt-8" />
          <CardContent className="p-6 flex flex-col items-center text-center gap-3">
            <div className="p-4 bg-orange-500 text-white rounded-2xl shadow-xl shadow-orange-200 group-hover:rotate-12 transition-transform">
              <Flame className="w-6 h-6" />
            </div>
            <div className="space-y-0.5">
              <span className="text-2xl font-black text-slate-800 block leading-none">{streak} Days</span>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Heat Streak</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-xl bg-white rounded-[2rem] group hover:-translate-y-1 transition-all duration-500 cursor-pointer overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 rounded-full -mr-8 -mt-8" />
          <CardContent className="p-6 flex flex-col items-center text-center gap-3">
            <div className="p-4 bg-primary text-white rounded-2xl shadow-xl shadow-primary/20 group-hover:-rotate-12 transition-transform">
              <Target className="w-6 h-6" />
            </div>
            <div className="space-y-0.5">
              <span className="text-2xl font-black text-slate-800 block leading-none">2 / 3</span>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Daily Missions</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mission Log */}
      <div className="space-y-5">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-headline font-black text-2xl text-slate-900 tracking-tight uppercase italic">Quests</h3>
          <span className="text-[9px] font-black text-primary bg-primary/10 px-3 py-1 rounded-full uppercase tracking-widest">Resets in 4h</span>
        </div>
        <div className="space-y-4">
          {CHALLENGES.map(challenge => (
            <ChallengeCard key={challenge.id} challenge={challenge} />
          ))}
        </div>
      </div>

      {/* Rewards Shelf */}
      <div className="space-y-5">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-headline font-black text-2xl text-slate-900 tracking-tight uppercase italic">Vault</h3>
          <button className="text-[10px] font-black text-primary flex items-center gap-1 uppercase tracking-widest hover:underline group">
            All Perks <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
        <div className="flex gap-6 overflow-x-auto pb-6 scrollbar-hide no-scrollbar snap-x">
          {BADGES.map(badge => (
            <div key={badge.id} className="flex-shrink-0 group snap-center text-center">
              <div className={cn(
                "w-24 h-24 rounded-[3rem] flex items-center justify-center text-4xl shadow-2xl transition-all duration-500 transform",
                points >= badge.points 
                  ? "bg-white border-2 border-accent group-hover:scale-110 group-hover:rotate-6 shadow-accent/10" 
                  : "bg-slate-100 grayscale opacity-30 border-2 border-transparent"
              )}>
                {badge.icon}
              </div>
              <span className={cn(
                "text-[10px] font-black block mt-3 uppercase tracking-tighter leading-none",
                points >= badge.points ? "text-slate-800" : "text-slate-400"
              )}>
                {badge.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Ecosystem Impact */}
      <div className="bg-slate-900 rounded-[2.5rem] p-8 space-y-4 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-accent/20 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-1000" />
        <div className="flex items-center gap-4 text-accent">
          <div className="bg-accent/20 p-2 rounded-xl">
            <Zap className="w-6 h-6 fill-current" />
          </div>
          <h4 className="text-xl font-headline font-black tracking-tight uppercase italic text-white">Network Impact</h4>
        </div>
        <p className="text-sm text-white/60 leading-relaxed font-bold italic">
          "MetroPulse AI izləməyiniz platforma sıxlığını <span className="text-accent font-black">12%</span> azaldır. Sənin hər XP balın paytaxtın daha rahat nəfəs alması deməkdir."
        </p>
      </div>
    </div>
  );
}