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
import { Train, Clock, Users, Save, Database, Camera, Radio, Activity, Terminal, ShieldAlert, Cpu, Info, Zap, LayoutGrid, RotateCcw, Map as MapIcon, Share2, CircleDot, Network } from 'lucide-react';
import { useMemoFirebase } from '@/firebase/provider';
import { cn } from '@/lib/utils';
import { SCI_CONSTANTS } from '@/app/lib/metro-utils';

const RED_LINE_STATIONS = [
  "Həzi Aslanov", "Əhmədli", "Xalqlar Dostluğu", "Neftçilər", "Qara Qarayev", 
  "Koroğlu", "Ulduz", "Nəriman Nərimanov", "Gənclik", "28 May", "Sahil", "İçərişəhər"
];

const GREEN_LINE_STATIONS = [
  "Dərnəgül", "Azadlıq Prospekti", "Nəsimi", "Memar Əcəmi", "20 Yanvar", 
  "İnşaatçılar", "Elmlər Akademiyası", "Nizami", "28 May"
];

const OTHER_STATIONS = ["Cəfər Cabbarlı", "Xətai", "Bakmil"];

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
        const level = patterns[station] || "medium";
        const id = `${station.replace(/\s+/g, '')}_Peak`;
        const ref = doc(db, 'schedules', id);
        batch.set(ref, {
          id,
          stationId: station,
          timeInterval: timeWindow,
          frequencyMinutes: 2,
          manualCongestionLevel: level,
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

      {/* Digital Network Topology (Replaced SVG with CSS Grid/Flex) */}
      <Card className="border-none shadow-2xl bg-white overflow-hidden rounded-[2.5rem] border-2 border-primary/5">
        <CardHeader className="bg-slate-950 text-white pb-4">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-primary text-white rounded-xl">
               <Network className="w-5 h-5" />
             </div>
             <div>
               <CardTitle className="text-xl font-headline font-black tracking-tight uppercase italic">Network.Status_Board</CardTitle>
               <CardDescription className="text-[10px] font-black text-primary uppercase tracking-widest">Baku Metro Live Topology</CardDescription>
             </div>
          </div>
        </CardHeader>
        <CardContent className="p-6 bg-slate-900">
          <div className="space-y-10">
            {/* Red Line Visualizer */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 px-2">
                <div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
                <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Qırmızı Xətt (Red Line)</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {RED_LINE_STATIONS.map((station, idx) => (
                  <div key={idx} className={cn(
                    "p-3 rounded-xl border border-white/5 bg-white/5 flex items-center gap-3 relative transition-all hover:bg-white/10 group",
                    station === "28 May" && "ring-2 ring-primary bg-primary/10 border-primary/20"
                  )}>
                    <div className={cn("w-1.5 h-1.5 rounded-full", station === "28 May" ? "bg-primary animate-pulse" : "bg-red-500")} />
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-tight",
                      station === "28 May" ? "text-white" : "text-white/60"
                    )}>{station}</span>
                    {idx < RED_LINE_STATIONS.length - 1 && (
                      <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-[1px] bg-red-500/20 hidden md:block" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Green Line Visualizer */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 px-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Yaşıl Xətt (Green Line)</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {GREEN_LINE_STATIONS.map((station, idx) => (
                  <div key={idx} className={cn(
                    "p-3 rounded-xl border border-white/5 bg-white/5 flex items-center gap-3 relative transition-all hover:bg-white/10",
                    station === "28 May" && "ring-2 ring-primary bg-primary/10 border-primary/20"
                  )}>
                    <div className={cn("w-1.5 h-1.5 rounded-full", station === "28 May" ? "bg-primary animate-pulse" : "bg-emerald-500")} />
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-tight",
                      station === "28 May" ? "text-white" : "text-white/60"
                    )}>{station}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Hub Info */}
            <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Info className="w-4 h-4 text-primary" />
                <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">28 May stansiyası bütün xətlərin kəsişmə mərkəzidir.</p>
              </div>
              <div className="flex gap-2">
                {OTHER_STATIONS.map(s => (
                  <span key={s} className="px-2 py-1 rounded bg-white/5 text-[8px] font-black text-white/30 uppercase border border-white/5">{s}</span>
                ))}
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
        <CardContent className="p-8 space-y-6">
          <div className="bg-slate-900 rounded-3xl p-8 text-center shadow-inner relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10">
               <Zap className="w-20 h-20 text-accent" />
            </div>
            <p className="text-2xl md:text-3xl font-mono font-black text-white tracking-tighter leading-none italic">
              SCI = (U<sub className="text-xs opacity-50">active</sub> × {SCI_CONSTANTS.ALPHA}) - (T<sub className="text-xs opacity-50">wait</sub> × {SCI_CONSTANTS.BETA}) + (L<sub className="text-xs opacity-50">overlap</sub> × {SCI_CONSTANTS.GAMMA})
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
               <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary font-black">U</div>
               <div>
                  <p className="text-xs font-black text-slate-800 uppercase tracking-tight">Aktiv İstifadəçi (U_active)</p>
                  <p className="text-[11px] text-slate-500 font-medium">Hal-hazırda həmin marşrutda olan və tətbiqi istifadə edən sərnişinlərin çəkisi ({SCI_CONSTANTS.ALPHA}).</p>
               </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
               <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center shrink-0 text-orange-500 font-black">T</div>
               <div>
                  <p className="text-xs font-black text-slate-800 uppercase tracking-tight">Gözləmə Zamanı (T_wait)</p>
                  <p className="text-[11px] text-slate-500 font-medium">Bakıda iş vaxtı (06:00-00:00) interval 2-3 dəqiqədir.</p>
               </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* IoT Status Card */}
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
              <h4 className="font-headline font-black text-xl tracking-tight uppercase italic">IoT Edge Node: ESP32-CAM</h4>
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
        <h3 className="font-headline font-black text-lg text-slate-800 flex items-center gap-3 px-1 uppercase tracking-tight italic">
          <Activity className="w-5 h-5 text-primary" /> Live Log
        </h3>
        <div className="space-y-3">
          {schedules?.map(s => (
            <Card key={s.id} className="border-none shadow-lg bg-white rounded-3xl p-5 flex items-center justify-between group hover:translate-x-1 transition-transform cursor-pointer overflow-hidden relative">
              <div className="flex items-center gap-4">
                {s.source === "ESP32-CAM" ? (
                  <div className="p-4 bg-accent/10 rounded-2xl shadow-inner relative overflow-hidden">
                    <Camera className="w-6 h-6 text-accent" />
                  </div>
                ) : s.source === "Auto-Pattern" ? (
                  <div className="p-4 bg-primary/10 rounded-2xl shadow-inner">
                    <LayoutGrid className="w-6 h-6 text-primary" />
                  </div>
                ) : (
                  <div className="p-4 bg-slate-100 rounded-2xl shadow-inner">
                    <Database className="w-6 h-6 text-slate-400" />
                  </div>
                )}
                <div className="space-y-0.5">
                  <p className="font-black text-lg text-slate-800 tracking-tight leading-none">{s.stationId}</p>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.1em] flex items-center gap-2">
                    {s.timeInterval} {s.detectedCount ? <><span className="w-1 h-1 rounded-full bg-accent" /> {s.detectedCount} OBJ DETECTED</> : <><span className="w-1 h-1 rounded-full bg-slate-300" /> {s.frequencyMinutes} MIN INTERVAL</>}
                  </p>
                </div>
              </div>
              <div className={cn(
                "px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-tighter shadow-sm",
                s.manualCongestionLevel === 'low' ? 'bg-emerald-100 text-emerald-700' :
                s.manualCongestionLevel === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                s.manualCongestionLevel === 'high' ? 'bg-orange-100 text-orange-700' :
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
