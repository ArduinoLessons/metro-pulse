
"use client";

import React from 'react';
import { BADGES } from '@/app/lib/metro-data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Trophy, Flame, Target, Star, ChevronRight, Sparkles } from 'lucide-react';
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
    <div className="space-y-6 animate-in fade-in duration-700 pb-10">
      {/* Level Summary */}
      <Card className="border-none shadow-xl bg-gradient-to-br from-primary via-primary to-primary/80 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-40 h-40 bg-accent/20 rounded-full -mr-16 -mt-16 blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12 blur-2xl" />
        
        <CardContent className="p-6 relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary-foreground/60">System Status</span>
              <h2 className="text-3xl font-headline font-bold tracking-tight">{currentLevel} Commuter</h2>
            </div>
            <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-md border border-white/30 shadow-inner">
              <Trophy className="w-8 h-8 text-white" />
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
              <span className="flex items-center gap-1"><Sparkles className="w-3 h-3" /> {points} Points</span>
              <span>Goal: {nextLevelPoints}</span>
            </div>
            <Progress value={progress} className="h-2.5 bg-white/20" />
            <p className="text-[10px] text-primary-foreground/50 font-medium text-center italic">
              {nextLevelPoints - points} more points to reach {currentLevel === 'Bronze' ? 'Silver' : currentLevel === 'Silver' ? 'Gold' : 'Elite'} status.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Streak & Challenges Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="border-none shadow-md bg-gradient-to-br from-orange-50 to-white group hover:-translate-y-1 transition-transform">
          <CardContent className="p-4 flex flex-col items-center text-center gap-2">
            <div className="p-3 bg-orange-500 rounded-2xl text-white shadow-lg shadow-orange-100 group-hover:scale-110 transition-transform">
              <Flame className="w-6 h-6" />
            </div>
            <div className="space-y-0.5">
              <span className="text-2xl font-bold text-orange-700 block">{streak} Days</span>
              <span className="text-[9px] font-bold uppercase tracking-widest text-orange-600/60">Active Streak</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-md bg-gradient-to-br from-accent/10 to-white group hover:-translate-y-1 transition-transform">
          <CardContent className="p-4 flex flex-col items-center text-center gap-2">
            <div className="p-3 bg-accent rounded-2xl text-primary shadow-lg shadow-accent/20 group-hover:scale-110 transition-transform">
              <Target className="w-6 h-6" />
            </div>
            <div className="space-y-0.5">
              <span className="text-2xl font-bold text-primary block">2 / 3</span>
              <span className="text-[9px] font-bold uppercase tracking-widest text-primary/50">Tasks Done</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Daily Challenges */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-headline font-bold text-lg text-slate-700">Daily Challenges</h3>
          <button className="text-[10px] font-bold text-primary uppercase tracking-widest hover:underline">Reset in 4h</button>
        </div>
        <div className="space-y-3">
          {CHALLENGES.map(challenge => (
            <ChallengeCard key={challenge.id} challenge={challenge} />
          ))}
        </div>
      </div>

      {/* Badges Selection */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-headline font-bold text-lg text-slate-700">Your Milestones</h3>
          <button className="text-xs font-bold text-primary flex items-center gap-1 group">
            All Perks <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide no-scrollbar snap-x">
          {BADGES.map(badge => (
            <div key={badge.id} className="flex-shrink-0 group snap-start">
              <div className={cn(
                "w-20 h-20 rounded-[2rem] flex items-center justify-center text-3xl shadow-md transition-all group-hover:rotate-6",
                points >= badge.points ? "bg-white border-2 border-accent" : "bg-slate-100 grayscale opacity-40 border-2 border-transparent"
              )}>
                {badge.icon}
              </div>
              <span className="text-[9px] font-bold block text-center mt-2 text-slate-500 uppercase leading-tight">
                {badge.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Impact Explanation */}
      <div className="bg-primary/5 border border-primary/10 rounded-2xl p-5 space-y-2">
        <div className="flex items-center gap-2 text-primary">
          <Star className="w-5 h-5 fill-current" />
          <h4 className="text-sm font-bold font-headline">Behavioral Impact</h4>
        </div>
        <p className="text-xs text-primary/70 leading-relaxed font-medium">
          By following MetroPulse AI, you're directly reducing platform crowding by <span className="text-primary font-bold">12%</span> and improving average boarding times for all passengers. Your reward points symbolize real-world efficiency gains.
        </p>
      </div>
    </div>
  );
}
