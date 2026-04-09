"use client";

import React from 'react';
import { STATIONS, PRIORITY_LEVELS, type PriorityLevel } from '@/app/lib/metro-data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Navigation, ArrowDownUp, Zap, Clock, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RoutePlannerProps {
  onPlan: (from: string, to: string, priority: PriorityLevel) => void;
  isLoading: boolean;
}

export function RoutePlanner({ onPlan, isLoading }: RoutePlannerProps) {
  const [from, setFrom] = React.useState<string>("");
  const [to, setTo] = React.useState<string>("");
  const [priority, setPriority] = React.useState<PriorityLevel>("normal");

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
  };

  const handlePlan = () => {
    if (from && to && from !== to) {
      onPlan(from, to, priority);
    }
  };

  return (
    <Card className="border-none shadow-lg overflow-hidden bg-white">
      <CardHeader className="bg-primary text-white pb-8">
        <CardTitle className="font-headline text-2xl">Plan Your Journey</CardTitle>
        <CardDescription className="text-primary-foreground/80">Configure your route and priority to get optimal guidance.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 pt-6 -mt-4 bg-white rounded-t-3xl">
        <div className="space-y-4 relative">
          <div className="space-y-2">
            <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Starting Station</Label>
            <Select value={from} onValueChange={setFrom}>
              <SelectTrigger className="h-12 bg-muted/30 border-none rounded-xl focus:ring-2 focus:ring-primary/20">
                <SelectValue placeholder="Select station..." />
              </SelectTrigger>
              <SelectContent>
                {STATIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <button 
            onClick={handleSwap}
            className="absolute right-4 top-[50px] z-10 p-2 bg-white rounded-full shadow-md border hover:bg-muted transition-colors"
          >
            <ArrowDownUp className="w-4 h-4 text-primary" />
          </button>

          <div className="space-y-2">
            <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Destination</Label>
            <Select value={to} onValueChange={setTo}>
              <SelectTrigger className="h-12 bg-muted/30 border-none rounded-xl focus:ring-2 focus:ring-primary/20">
                <SelectValue placeholder="Select destination..." />
              </SelectTrigger>
              <SelectContent>
                {STATIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-3">
          <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Priority Level</Label>
          <div className="grid grid-cols-3 gap-2">
            {PRIORITY_LEVELS.map((level) => (
              <button
                key={level.id}
                onClick={() => setPriority(level.id)}
                className={cn(
                  "flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all gap-1.5",
                  priority === level.id 
                    ? "border-primary bg-primary/5 text-primary" 
                    : "border-muted bg-transparent text-muted-foreground hover:border-muted-foreground/30"
                )}
              >
                {level.id === 'urgent' && <Zap className="w-5 h-5" />}
                {level.id === 'normal' && <Clock className="w-5 h-5" />}
                {level.id === 'flexible' && <ShieldCheck className="w-5 h-5" />}
                <span className="text-[10px] font-bold uppercase">{level.label}</span>
              </button>
            ))}
          </div>
        </div>

        <Button 
          className="w-full h-14 rounded-2xl text-lg font-bold transition-all hover:scale-[1.02] active:scale-[0.98]"
          disabled={!from || !to || from === to || isLoading}
          onClick={handlePlan}
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Optimizing...</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Navigation className="w-5 h-5" />
              <span>Get Smart Guidance</span>
            </div>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
