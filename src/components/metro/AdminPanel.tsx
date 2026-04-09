"use client";

import React, { useState } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, doc, setDoc, query, orderBy } from 'firebase/firestore';
import { STATIONS } from '@/app/lib/metro-data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Train, Clock, Users, Save, Database, Camera, Radio, Activity, Terminal, ShieldAlert } from 'lucide-react';
import { useMemoFirebase } from '@/firebase/provider';
import { cn } from '@/lib/utils';

export function AdminPanel() {
  const db = useFirestore();
  const { toast } = useToast();
  
  const [selectedStation, setSelectedStation] = useState("");
  const [interval, setInterval] = useState("08:00-09:00");
  const [frequency, setFrequency] = useState("3");
  const [congestion, setCongestion] = useState("medium");

  const schedulesQuery = useMemoFirebase(() => query(collection(db, 'schedules'), orderBy('lastUpdated', 'desc')), [db]);
  const { data: schedules } = useCollection(schedulesQuery);

  const handleUpdate = async () => {
    if (!selectedStation) return;

    const scheduleId = `${selectedStation.replace(/\s+/g, '')}_${interval.replace(/:/g, '')}`;
    const scheduleRef = doc(db, 'schedules', scheduleId);

    try {
      await setDoc(scheduleRef, {
        id: scheduleId,
        stationId: selectedStation,
        timeInterval: interval,
        frequencyMinutes: Number(frequency),
        manualCongestionLevel: congestion,
        lastUpdated: new Date().toISOString(),
        source: "Manual"
      }, { merge: true });

      toast({ title: "Məlumat yeniləndi", description: `${selectedStation} üçün cədvəl qeyd olundu.` });
    } catch (e) {
      toast({ title: "Xəta", description: "Məlumatı saxlamaq mümkün olmadı.", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-10 duration-700 pb-12">
      <div className="flex items-center gap-3 px-1">
        <Terminal className="w-6 h-6 text-primary" />
        <h2 className="text-3xl font-headline font-black text-slate-900 tracking-tight italic">Control.Center</h2>
      </div>

      {/* IoT Status Card - Pitch Optimized */}
      <Card className="border-none shadow-2xl bg-slate-900 text-white overflow-hidden rounded-[2.5rem] relative">
        <div className="absolute top-0 right-0 p-8 opacity-20 pointer-events-none">
          <Radio className="w-32 h-32 text-accent animate-pulse" />
        </div>
        <CardContent className="p-8 relative z-10 space-y-6">
          <div className="flex items-center gap-4">
            <div className="bg-accent/20 p-4 rounded-3xl border border-accent/30 shadow-inner">
              <Camera className="w-8 h-8 text-accent animate-float" />
            </div>
            <div>
              <h4 className="font-headline font-black text-xl tracking-tight uppercase">IoT Edge Node: ESP32-CAM</h4>
              <div className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-accent animate-ping" />
                 <span className="text-[10px] text-accent font-black uppercase tracking-[0.2em]">Live Stream Active</span>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10">
               <span className="text-[9px] font-black text-white/40 uppercase block mb-1">Incoming Packets</span>
               <p className="text-xl font-mono font-bold">128 kbps</p>
            </div>
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10">
               <span className="text-[9px] font-black text-white/40 uppercase block mb-1">AI Inference Delay</span>
               <p className="text-xl font-mono font-bold text-accent">12ms</p>
            </div>
          </div>

          <div className="bg-accent/10 rounded-2xl p-4 border border-accent/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity className="w-4 h-4 text-accent" />
              <span className="text-[10px] font-black text-accent uppercase tracking-widest">Hook: /api/camera-update</span>
            </div>
            <span className="text-[9px] bg-accent text-slate-900 px-3 py-1 rounded-full font-black uppercase tracking-tighter">Connected</span>
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-2xl bg-white rounded-[2.5rem]">
        <CardHeader className="px-8 pt-8 pb-4">
          <div className="flex items-center gap-4">
            <div className="bg-primary/10 p-3 rounded-2xl">
              <Database className="w-6 h-6 text-primary" />
            </div>
            <div>
              <CardTitle className="font-headline font-black text-xl tracking-tight">Manual Data Override</CardTitle>
              <CardDescription className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Simulator Settings</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-8 pb-8 pt-4 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Target Station</Label>
              <Select value={selectedStation} onValueChange={setSelectedStation}>
                <SelectTrigger className="bg-slate-50 border-none text-slate-800 h-14 rounded-2xl font-bold">
                  <SelectValue placeholder="Seçin..." />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-none shadow-2xl">
                  {STATIONS.map(s => <SelectItem key={s} value={s} className="font-bold">{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3">
              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Time Window</Label>
              <Input 
                value={interval} 
                onChange={(e) => setInterval(e.target.value)}
                className="bg-slate-50 border-none h-14 rounded-2xl font-bold text-slate-800" 
                placeholder="08:00-09:00"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Frequency (min)</Label>
              <Input 
                type="number"
                value={frequency} 
                onChange={(e) => setFrequency(e.target.value)}
                className="bg-slate-50 border-none h-14 rounded-2xl font-bold text-slate-800" 
              />
            </div>
            <div className="space-y-3">
              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Simulation Load</Label>
              <Select value={congestion} onValueChange={setCongestion}>
                <SelectTrigger className="bg-slate-50 border-none text-slate-800 h-14 rounded-2xl font-bold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-none shadow-2xl">
                  <SelectItem value="low" className="font-bold text-emerald-600">Low (Empty)</SelectItem>
                  <SelectItem value="medium" className="font-bold text-yellow-600">Medium (Normal)</SelectItem>
                  <SelectItem value="high" className="font-bold text-orange-600">High (Crowded)</SelectItem>
                  <SelectItem value="very high" className="font-bold text-red-600">Critical (Full)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button onClick={handleUpdate} className="w-full h-16 rounded-[2rem] font-black uppercase tracking-widest text-sm bg-primary hover:bg-primary/90 shadow-2xl shadow-primary/20 transition-all active:scale-95">
            <Save className="w-5 h-5 mr-3" /> Sync with Database
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="font-headline font-black text-lg text-slate-800 flex items-center gap-3 px-1 uppercase tracking-tight">
          <Activity className="w-5 h-5 text-primary" /> Live Log
        </h3>
        <div className="space-y-3">
          {schedules?.map(s => (
            <Card key={s.id} className="border-none shadow-lg bg-white rounded-3xl p-5 flex items-center justify-between group hover:translate-x-1 transition-transform cursor-pointer">
              <div className="flex items-center gap-4">
                {s.source === "ESP32-CAM" ? (
                  <div className="p-4 bg-accent/10 rounded-2xl shadow-inner">
                    <Camera className="w-6 h-6 text-accent" />
                  </div>
                ) : (
                  <div className="p-4 bg-slate-100 rounded-2xl shadow-inner">
                    <Database className="w-6 h-6 text-slate-400" />
                  </div>
                )}
                <div className="space-y-0.5">
                  <p className="font-black text-lg text-slate-800 tracking-tight">{s.stationId}</p>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.1em]">
                    {s.timeInterval} {s.detectedCount ? `• ${s.detectedCount} OBJ DETECTED` : `• ${s.frequencyMinutes} MIN INTERVAL`}
                  </p>
                </div>
              </div>
              <div className={cn(
                "px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-tighter shadow-sm",
                s.manualCongestionLevel === 'low' ? 'bg-emerald-100 text-emerald-700' :
                s.manualCongestionLevel === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                'bg-red-100 text-red-700'
              )}>
                {s.manualCongestionLevel}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
