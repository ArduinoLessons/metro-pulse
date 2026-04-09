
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
import { Train, Clock, Users, Save, Database } from 'lucide-react';
import { useMemoFirebase } from '@/firebase/provider';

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
        lastUpdated: new Date().toISOString()
      }, { merge: true });

      toast({ title: "Məlumat yeniləndi", description: `${selectedStation} üçün cədvəl qeyd olundu.` });
    } catch (e) {
      toast({ title: "Xəta", description: "Məlumatı saxlamaq mümkün olmadı.", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <Card className="border-none shadow-xl bg-slate-900 text-white">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2 rounded-xl">
              <Database className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="font-headline text-xl">Mərkəzi İdarəetmə Paneli</CardTitle>
              <CardDescription className="text-slate-400">Stansiya intervalları və AI simulyasiya datası.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Stansiya</Label>
              <Select value={selectedStation} onValueChange={setSelectedStation}>
                <SelectTrigger className="bg-slate-800 border-none text-white h-12">
                  <SelectValue placeholder="Seçin..." />
                </SelectTrigger>
                <SelectContent>
                  {STATIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Saat İntervalı</Label>
              <Input 
                value={interval} 
                onChange={(e) => setInterval(e.target.value)}
                className="bg-slate-800 border-none h-12 text-white" 
                placeholder="08:00-09:00"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">İnterval (Dəq)</Label>
              <Input 
                type="number"
                value={frequency} 
                onChange={(e) => setFrequency(e.target.value)}
                className="bg-slate-800 border-none h-12 text-white" 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Sıxlıq (AI Mode)</Label>
              <Select value={congestion} onValueChange={setCongestion}>
                <SelectTrigger className="bg-slate-800 border-none text-white h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Aşağı</SelectItem>
                  <SelectItem value="medium">Normal</SelectItem>
                  <SelectItem value="high">Yüksək</SelectItem>
                  <SelectItem value="very high">Çox Yüksək</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button onClick={handleUpdate} className="w-full h-12 rounded-xl font-bold bg-primary hover:bg-primary/90 mt-2">
            <Save className="w-4 h-4 mr-2" /> Datanı Təsdiqlə
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h3 className="font-headline font-bold text-slate-700 flex items-center gap-2 px-1">
          <Train className="w-4 h-4" /> Son Girişlər
        </h3>
        <div className="space-y-2">
          {schedules?.map(s => (
            <div key={s.id} className="bg-white p-3 rounded-xl shadow-sm border flex items-center justify-between">
              <div>
                <p className="font-bold text-sm text-slate-800">{s.stationId}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase">{s.timeInterval} | {s.frequencyMinutes} dəq</p>
              </div>
              <div className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase ${
                s.manualCongestionLevel === 'low' ? 'bg-emerald-100 text-emerald-600' :
                s.manualCongestionLevel === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                'bg-red-100 text-red-600'
              }`}>
                {s.manualCongestionLevel}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
