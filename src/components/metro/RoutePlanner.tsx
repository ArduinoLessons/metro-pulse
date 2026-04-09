"use client";

import React from 'react';
import { STATIONS, PRIORITY_LEVELS, SPECIAL_CATEGORIES, type PriorityLevel, type SpecialCategory } from '@/app/lib/metro-data';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Navigation, ArrowDownUp, Zap, Clock, ShieldCheck, Sparkles, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RoutePlannerProps {
  onPlan: (from: string, to: string, priority: PriorityLevel, category: SpecialCategory) => void;
  isLoading: boolean;
}

export function RoutePlanner({ onPlan, isLoading }: RoutePlannerProps) {
  const [from, setFrom] = React.useState<string>("");
  const [to, setTo] = React.useState<string>("");
  const [priority, setPriority] = React.useState<PriorityLevel>("normal");
  const [category, setCategory] = React.useState<SpecialCategory>("none");

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
  };

  const handlePlan = () => {
    if (from && to && from !== to) {
      onPlan(from, to, priority, category);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="space-y-2 text-center mb-8">
        <h2 className="text-3xl font-headline font-black text-slate-900 tracking-tight">Haraya Gedirsən?</h2>
        <p className="text-sm text-slate-500 font-medium">AI mühərriki ən uyğun vaqonu və vaxtı hesablasın.</p>
      </div>

      <Card className="border-none shadow-2xl bg-white rounded-[2.5rem] overflow-hidden">
        <CardContent className="p-8 space-y-8">
          {/* Station Selection Area */}
          <div className="space-y-4 relative">
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10">
                <div className="w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-primary/10" />
              </div>
              <Select value={from} onValueChange={setFrom}>
                <SelectTrigger className="h-16 pl-12 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 text-base font-bold text-slate-800">
                  <SelectValue placeholder="Başlanğıc Stansiya" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-none shadow-2xl">
                  {STATIONS.map(s => <SelectItem key={s} value={s} className="font-bold py-3">{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <button 
              onClick={handleSwap}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3 bg-white rounded-2xl shadow-xl border border-slate-100 hover:rotate-180 transition-transform active:scale-90"
            >
              <ArrowDownUp className="w-5 h-5 text-primary" />
            </button>

            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10">
                <MapPin className="w-4 h-4 text-accent" />
              </div>
              <Select value={to} onValueChange={setTo}>
                <SelectTrigger className="h-16 pl-12 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 text-base font-bold text-slate-800">
                  <SelectValue placeholder="Təyinat Stansiyası" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-none shadow-2xl">
                  {STATIONS.map(s => <SelectItem key={s} value={s} className="font-bold py-3">{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Special Category Selection */}
          <div className="space-y-4">
            <Label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Sərnişin Statusu</Label>
            <div className="grid grid-cols-4 gap-3">
              {SPECIAL_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={cn(
                    "flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all gap-1.5",
                    category === cat.id 
                      ? "border-primary bg-primary/5 text-primary shadow-inner" 
                      : "border-slate-50 bg-slate-50/50 text-slate-400 hover:border-slate-200"
                  )}
                >
                  <span className="text-2xl mb-1">{cat.icon}</span>
                  <span className="text-[8px] font-black uppercase leading-none">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Priority Levels */}
          <div className="space-y-4">
            <Label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Prioritet</Label>
            <div className="grid grid-cols-3 gap-3">
              {PRIORITY_LEVELS.map((level) => (
                <button
                  key={level.id}
                  onClick={() => setPriority(level.id)}
                  className={cn(
                    "flex flex-col items-center justify-center p-4 rounded-3xl border-2 transition-all gap-2",
                    priority === level.id 
                      ? "border-primary bg-primary/5 text-primary shadow-lg shadow-primary/5" 
                      : "border-slate-50 bg-slate-50 text-slate-400 hover:border-slate-200"
                  )}
                >
                  {level.id === 'urgent' && <Zap className="w-5 h-5" />}
                  {level.id === 'normal' && <Clock className="w-5 h-5" />}
                  {level.id === 'flexible' && <ShieldCheck className="w-5 h-5" />}
                  <span className="text-[10px] font-black uppercase tracking-tight">{level.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Submit Action */}
          <Button 
            className="w-full h-16 rounded-3xl text-lg font-black transition-all transform hover:scale-[1.02] active:scale-[0.98] bg-slate-900 text-white hover:bg-slate-800 shadow-2xl shadow-slate-200 group"
            disabled={!from || !to || from === to || isLoading}
            onClick={handlePlan}
          >
            {isLoading ? (
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                <span className="uppercase tracking-widest text-sm">Analiz Edilir...</span>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-accent animate-pulse" />
                <span className="uppercase tracking-widest text-sm">Optimal Marşrutu Tap</span>
              </div>
            )}
          </Button>
        </CardContent>
      </Card>

      <div className="bg-primary/5 border border-primary/10 rounded-3xl p-6 text-center">
        <p className="text-[11px] font-bold text-primary/70 leading-relaxed uppercase tracking-widest">
          Sənin hər bir seçimin AI mühərrikini daha da təkmilləşdirir və şəhər mobilliyinə töhfə verir.
        </p>
      </div>
    </div>
  );
}