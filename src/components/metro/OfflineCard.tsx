
"use client";

import React, { useState, useEffect } from 'react';
import type { OfflineCongestionPredictionOutput } from '@/ai/flows/offline-congestion-prediction-flow';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { WifiOff, AlertCircle, Info, TrendingUp, TrendingDown, Minus, Bluetooth, SignalHigh } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface OfflineCardProps {
  prediction: OfflineCongestionPredictionOutput;
}

export function OfflineCard({ prediction }: OfflineCardProps) {
  const [nearbyDevices, setNearbyDevices] = useState(0);

  useEffect(() => {
    // Simulate detecting nearby devices via Bluetooth/BLE
    setNearbyDevices(Math.floor(Math.random() * 45) + 5);
  }, []);

  const getCongestionColor = (level: string) => {
    switch(level) {
      case 'low': return 'text-emerald-500';
      case 'medium': return 'text-yellow-500';
      case 'high': return 'text-orange-500';
      case 'very high': return 'text-red-500';
      default: return 'text-muted-foreground';
    }
  };

  const getCongestionIcon = (level: string) => {
    switch(level) {
      case 'low': return <TrendingDown className="w-5 h-5" />;
      case 'medium': return <Minus className="w-5 h-5" />;
      default: return <TrendingUp className="w-5 h-5" />;
    }
  };

  const confidenceValue = prediction.confidenceScore.toLowerCase().includes('high') ? 85 : 
                          prediction.confidenceScore.toLowerCase().includes('medium') ? 60 : 35;

  return (
    <Card className="border-none shadow-xl overflow-hidden bg-white">
      <CardHeader className="bg-slate-900 text-white flex flex-row items-center gap-3 py-4">
        <div className="bg-white/10 p-2 rounded-lg">
          <WifiOff className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <CardTitle className="text-lg font-headline tracking-tight">Offline Intelligence</CardTitle>
          <p className="text-[10px] text-white/50 font-bold uppercase tracking-widest">Cached Historical Patterns</p>
        </div>
        <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded-full">
           <SignalHigh className="w-3 h-3 text-emerald-400" />
           <span className="text-[9px] font-bold">CACHED</span>
        </div>
      </CardHeader>
      
      <CardContent className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Predicted Load</span>
            <div className={cn("flex items-center gap-2 text-3xl font-bold uppercase tracking-tighter", getCongestionColor(prediction.congestionLevel))}>
              {getCongestionIcon(prediction.congestionLevel)}
              {prediction.congestionLevel}
            </div>
          </div>
          <div className="text-right space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Confidence Score</span>
            <div className="text-sm font-bold text-slate-700">{prediction.confidenceScore}</div>
            <Progress value={confidenceValue} className="h-1.5 w-24 bg-slate-100" />
          </div>
        </div>

        {/* Nearby Device Density Section */}
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-full">
              <Bluetooth className="w-5 h-5 text-primary" />
            </div>
            <div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Proximity Scan</span>
              <p className="text-xs font-bold text-slate-700">{nearbyDevices} nearby signals detected</p>
            </div>
          </div>
          <div className={cn(
            "text-[9px] font-bold px-2 py-1 rounded-md",
            nearbyDevices > 30 ? "bg-orange-100 text-orange-700" : "bg-emerald-100 text-emerald-700"
          )}>
            {nearbyDevices > 30 ? "DENSE" : "SPARSE"}
          </div>
        </div>

        <div className="bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 leading-relaxed italic font-medium">
            "{prediction.explanation}"
          </p>
        </div>

        <div className="flex items-start gap-3 bg-blue-50 p-4 rounded-2xl border border-blue-100">
          <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
          <p className="text-[11px] text-blue-700 leading-relaxed font-medium">
            No active data link. Using Bluetooth beacon density and historical commute signatures to guide you. Suggestions may vary from real conditions.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
