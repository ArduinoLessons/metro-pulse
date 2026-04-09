"use client";

import React, { useState } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, doc, setDoc, query, orderBy, writeBatch } from 'firebase/firestore';
import { STATIONS } from '@/app/lib/metro-data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Database, Save, Terminal, RotateCcw, Network, Cpu, Info, Zap, LayoutGrid, Activity, Camera, Radio, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useMemoFirebase } from '@/firebase/provider';
import { cn } from '@/lib/utils';
import { SCI_CONSTANTS } from '@/app/lib/metro-utils';

const SHARED_SECTION = [
  "Həzi Aslanov", "Əhmədli", "Xalqlar Dostluğu", "Neftçilər", "Qara Qarayev", 
  "Koroğlu", "Ulduz", "Nəriman Nərimanov", "Gənclik", "28 May"
];

const RED_FORK = ["Sahil", "İçərişəhər"];

const GREEN_FORK = [
  "Nizami", "Elmlər Akademiyası", "İnşaatçılar", "20 Yanvar", 
  "Memar Əcəmi", "Nəsimi", "Azadlıq Prospekti", "Dərnəgül"
];

export function AdminPanel() {
  const db = useFirestore();
  const { toast } = useToast();
  
  const [selectedStation, setSelectedStation] = useState("");
  const [interval, setInterval] = useState("08:00-09:00");
  const [frequency, setFrequency] = useState("3");
  const [congestion, setCongestion] = useState("medium");
  const [isSeeding, setIsSeeding] = useState(false);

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

  const handleSeedData = async () => {
    setIsSeeding(true);
    const batch = writeBatch(db);
    const timeWindow = "08:00-09:00"; 

    const patterns: Record<string, string> = {
      "Həzi Aslanov": "low",
      "Əhmədli": "low",
      "Xalqlar Dostluğu": "low",
      "Neftçilər": "low",
      "Qara Qarayev": "medium",
      "Koroğlu": "medium",
      "Ulduz": "medium",
      "Nəriman Nərimanov": "high",
      "Gənclik": "high",
      "28 May": "very high",
      "Nizami": "high",
      "Elmlər Akademiyası": "high",
      "İnşaatçılar": "medium",
      "20 Yanvar": "medium",
      "Memar Əcəmi": "high",
      "Nəsimi": "low",
      "Azadlıq Prospekti": "low",
      "Dərnəgül": "low",
      "İçərişəhər": "low",
      "Sahil": "medium"
    };

    try {
      STATIONS.forEach(station => {
        const id = `${station.replace(/\s+/g, '')}_Peak`;
        const ref = doc(db, 'schedules', id);
        batch.set(ref, {
          id,
          stationId: station,
          timeInterval: timeWindow,
          frequencyMinutes: 2,
          manualCongestionLevel: patterns[station] || "medium",
          lastUpdated: new Date().toISOString(),
          source: "Auto-Pattern"
        }, { merge: true });
      });

      await batch.commit();
      toast({ title: "Sistem Başlatıldı", description: "Bakı Metrosu hərəkət modeli yükləndi." });
    } catch (e) {
      toast({ title: "Xəta", variant: "destructive" });
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-10 duration-700 pb-12">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-3">
          <Terminal className="w-6 h-6 text-primary" />
          <h2 className="text-3xl font-headline font-black text-slate-900 tracking-tight italic">Control.Center</h2>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleSeedData}
          disabled={isSeeding}
          className="border-primary/20 text-primary font-black uppercase tracking-widest text-[9px] rounded-xl hover:bg-primary/5"
        >
          <RotateCcw className={cn("w-3 h-3 mr-2", isSeeding && "animate-spin")} />
          Initialize Pattern
        </Button>
      </div>

      {/* Schematic Metro Map: Optimized for Mobile Screen */}
      <Card className="border-none shadow-2xl bg-slate-950 text-white overflow-hidden rounded-[2.5rem]">
        <CardHeader className="bg-white/5 border-b border-white/5 pb-4">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-primary text-white rounded-xl">
               <Network className="w-5 h-5" />
             </div>
             <div>
               <CardTitle className="text-xl font-headline font-black tracking-tight uppercase italic">Network.Status_Map</CardTitle>
               <CardDescription className="text-[10px] font-black text-primary uppercase tracking-widest">Baku Metro Shared & Fork Layout</CardDescription>
             </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 md:p-8">
          <div className="space-y-12 py-6 overflow-hidden">
            
            {/* Shared Section - Horizontal Scrollable */}
            <div className="relative pb-16">
              <span className="text-[10px] font-black text-primary/60 uppercase tracking-widest block mb-6 px-2">Shared Section (H.Aslanov - 28 May)</span>
              <div className="flex items-center gap-10 overflow-x-auto no-scrollbar pb-10 px-4 snap-x">
                {SHARED_SECTION.map((station, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-4 group relative snap-center">
                    {/* Parallel Lines Background */}
                    <div className="absolute top-[8px] -left-10 w-20 h-1.5 bg-gradient-to-r from-red-600 to-emerald-600 opacity-20 -z-10" />
                    
                    <div className={cn(
                      "w-4 h-4 rounded-full border-4 border-slate-950 shadow-lg transition-all group-hover:scale-125 bg-white ring-2 shrink-0",
                      station === "28 May" ? "ring-primary animate-pulse scale-125" : "ring-slate-700"
                    )} />
                    <span className={cn(
                      "text-[9px] font-black uppercase tracking-tighter whitespace-nowrap rotate-45 origin-left mt-2",
                      station === "28 May" ? "text-primary text-[11px]" : "text-white/40 group-hover:text-white"
                    )}>
                      {station}
                    </span>
                    {station === "28 May" && (
                       <div className="absolute -right-8 top-1">
                          <ArrowUpRight className="w-4 h-4 text-red-600 animate-pulse" />
                       </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Branches Section */}
            <div className="grid grid-cols-1 gap-12">
              {/* Red Fork */}
              <div className="space-y-4">
                <span className="text-[10px] font-black text-red-500 uppercase tracking-widest block px-2">Red Line Branch</span>
                <div className="flex gap-8 items-center overflow-x-auto no-scrollbar px-4 pb-4">
                  {RED_FORK.map((station, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-3 group shrink-0">
                      <div className="w-3.5 h-3.5 rounded-full border-4 border-slate-950 bg-red-600 ring-2 ring-red-600/30" />
                      <span className="text-[9px] font-black uppercase text-white/40 group-hover:text-white whitespace-nowrap">{station}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Green Fork - Horizontal Scrollable */}
              <div className="space-y-4">
                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest block px-2">Green Line Branch</span>
                <div className="flex overflow-x-auto no-scrollbar gap-8 items-center pb-8 px-4">
                  {GREEN_FORK.map((station, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-3 group shrink-0">
                      <div className="w-3.5 h-3.5 rounded-full border-4 border-slate-950 bg-emerald-600 ring-2 ring-emerald-600/30" />
                      <span className="text-[9px] font-black uppercase text-white/40 group-hover:text-white whitespace-nowrap">{station}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white/5 p-4 rounded-2xl space-y-3 border border-white/5 mt-4">
              <div className="flex items-center gap-3">
                <Info className="w-4 h-4 text-primary" />
                <p className="text-[9px] text-white/40 font-bold uppercase tracking-widest italic">H.Aslanov - 28 May arası hər iki xətt eyni yoldadır.</p>
              </div>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-600" />
                  <span className="text-[9px] font-black text-white/30 uppercase tracking-tighter">İçərişəhər</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-600" />
                  <span className="text-[9px] font-black text-white/30 uppercase tracking-tighter">Dərnəgül</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* SCI Formula Section */}
      <Card className="border-none shadow-2xl bg-white overflow-hidden rounded-[2.5rem] border-2 border-primary/5">
        <CardHeader className="bg-primary/5 pb-4">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-primary text-white rounded-xl">
               <Cpu className="w-5 h-5" />
             </div>
             <div>
               <CardTitle className="text-xl font-headline font-black tracking-tight uppercase italic">Formula.Engine</CardTitle>
               <CardDescription className="text-[10px] font-black text-primary uppercase tracking-widest">Passenger Comfort Index (SCI)</CardDescription>
             </div>
          </div>
        </CardHeader>
        <CardContent className="p-6 md:p-8 space-y-6">
          <div className="bg-slate-900 rounded-3xl p-6 md:p-8 text-center shadow-inner relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10">
               <Zap className="w-20 h-20 text-accent" />
            </div>
            <p className="text-xl md:text-3xl font-mono font-black text-white tracking-tighter leading-none italic break-all md:break-normal">
              SCI = (U<sub className="text-xs opacity-50">active</sub> × {SCI_CONSTANTS.ALPHA}) - (T<sub className="text-xs opacity-50">wait</sub> × {SCI_CONSTANTS.BETA}) + (L<sub className="text-xs opacity-50">overlap</sub> × {SCI_CONSTANTS.GAMMA})
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
               <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary font-black text-xs">U</div>
               <div>
                  <p className="text-xs font-black text-slate-800 uppercase tracking-tight">Aktiv İstifadəçi (U_active)</p>
                  <p className="text-[11px] text-slate-500 font-medium italic">Sistemdə olan aktiv sərnişinlərin çəkisi.</p>
               </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
               <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center shrink-0 text-orange-500 font-black text-xs">T</div>
               <div>
                  <p className="text-xs font-black text-slate-800 uppercase tracking-tight">Gözləmə Zamanı (T_wait)</p>
                  <p className="text-[11px] text-slate-500 font-medium italic">Baku Metro intervalı: 2-3 dəqiqə.</p>
               </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* IoT Status Card */}
      <Card className="border-none shadow-2xl bg-slate-900 text-white overflow-hidden rounded-[2.5rem] relative">
        <div className="absolute top-0 right-0 p-8 opacity-20 pointer-events-none">
          <Radio className="w-24 h-24 text-accent animate-pulse" />
        </div>
        <CardContent className="p-8 relative z-10 space-y-6">
          <div className="flex items-center gap-4">
            <div className="bg-accent/20 p-4 rounded-3xl border border-accent/30 shadow-inner">
              <Camera className="w-8 h-8 text-accent animate-float" />
            </div>
            <div>
              <h4 className="font-headline font-black text-xl tracking-tight uppercase italic text-white">IoT Edge Node: ESP32-CAM</h4>
              <div className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-accent animate-ping" />
                 <span className="text-[10px] text-accent font-black uppercase tracking-[0.2em]">Live Stream Active</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10">
               <span className="text-[9px] font-black text-white/40 uppercase block mb-1">Status</span>
               <p className="text-xl font-mono font-bold text-accent">ONLINE</p>
            </div>
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10">
               <span className="text-[9px] font-black text-white/40 uppercase block mb-1">Latency</span>
               <p className="text-xl font-mono font-bold">12ms</p>
            </div>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  <SelectItem value="low" className="font-bold">Low</SelectItem>
                  <SelectItem value="medium" className="font-bold">Medium</SelectItem>
                  <SelectItem value="high" className="font-bold">High</SelectItem>
                  <SelectItem value="very high" className="font-bold">Very High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button onClick={handleUpdate} className="w-full h-16 rounded-[2rem] font-black uppercase tracking-widest text-sm bg-primary hover:bg-primary/90 shadow-2xl shadow-primary/20">
            <Save className="w-5 h-5 mr-3" /> Sync with Database
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="font-headline font-black text-lg text-slate-800 flex items-center gap-3 px-1 uppercase tracking-tight italic">
          <Activity className="w-5 h-5 text-primary" /> Live Log
        </h3>
        <div className="space-y-3">
          {schedules?.map(s => (
            <Card key={s.id} className="border-none shadow-lg bg-white rounded-3xl p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "p-4 rounded-2xl shadow-inner",
                  s.source === "ESP32-CAM" ? "bg-accent/10" : "bg-primary/10"
                )}>
                  {s.source === "ESP32-CAM" ? <Camera className="w-6 h-6 text-accent" /> : <LayoutGrid className="w-6 h-6 text-primary" />}
                </div>
                <div className="space-y-0.5">
                  <p className="font-black text-lg text-slate-800 tracking-tight leading-none">{s.stationId}</p>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.1em]">
                    {s.timeInterval} • {s.source}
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