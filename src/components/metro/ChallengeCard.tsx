
"use client";

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, Circle, Trophy } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface Challenge {
  id: string;
  title: string;
  description: string;
  progress: number;
  total: number;
  reward: number;
}

export function ChallengeCard({ challenge }: { challenge: Challenge }) {
  const isComplete = challenge.progress >= challenge.total;

  return (
    <Card className="border-none shadow-md bg-white overflow-hidden group hover:shadow-lg transition-all">
      <CardContent className="p-4 flex items-center gap-4">
        <div className="flex-shrink-0">
          {isComplete ? (
            <div className="bg-emerald-100 p-2 rounded-full">
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            </div>
          ) : (
            <div className="bg-slate-100 p-2 rounded-full text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
              <Circle className="w-6 h-6" />
            </div>
          )}
        </div>
        
        <div className="flex-1 space-y-1.5">
          <div className="flex justify-between items-start">
            <h4 className="text-sm font-bold text-slate-800">{challenge.title}</h4>
            <div className="flex items-center gap-1 text-[10px] font-bold text-primary bg-primary/5 px-2 py-0.5 rounded-full">
              <Trophy className="w-3 h-3" />
              {challenge.reward}
            </div>
          </div>
          <p className="text-xs text-slate-500 leading-tight">{challenge.description}</p>
          <div className="space-y-1">
            <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase tracking-widest">
              <span>Progress</span>
              <span>{challenge.progress}/{challenge.total}</span>
            </div>
            <Progress value={(challenge.progress / challenge.total) * 100} className="h-1 bg-slate-100" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
