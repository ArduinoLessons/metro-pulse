"use client";

import React, { useState } from 'react';
import { useAuth } from '@/firebase';
import { initiateEmailSignIn, initiateEmailSignUp, initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Train, Mail, Lock, ArrowRight, UserCircle } from 'lucide-react';

export function AuthScreen() {
  const auth = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      initiateEmailSignIn(auth, email, password);
    } else {
      initiateEmailSignUp(auth, email, password);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md border-none shadow-2xl rounded-[2.5rem] overflow-hidden">
        <CardHeader className="bg-primary text-white pt-10 pb-12 text-center relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
          <div className="flex justify-center mb-4">
            <div className="bg-white p-3 rounded-2xl shadow-lg">
              <Train className="w-8 h-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-3xl font-headline font-bold">MetroPulse</CardTitle>
          <CardDescription className="text-primary-foreground/70 font-medium">
            Ağıllı Metro Bələdçinizə xoş gəldiniz
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8 -mt-8 bg-white rounded-t-[2.5rem] relative">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">E-poçt</Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input 
                  type="email" 
                  placeholder="nümunə@mail.com" 
                  className="pl-12 h-14 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Şifrə</Label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input 
                  type="password" 
                  placeholder="••••••••" 
                  className="pl-12 h-14 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>
            <Button type="submit" className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20 group">
              {isLogin ? 'Daxil Ol' : 'Qeydiyyatdan Keç'}
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </form>

          <div className="mt-6 flex flex-col gap-3">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm text-slate-500 font-medium hover:text-primary transition-colors"
            >
              {isLogin ? 'Hesabınız yoxdur? Qeydiyyat' : 'Artıq hesabınız var? Daxil olun'}
            </button>
            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-slate-300 font-bold">VƏ YA</span></div>
            </div>
            <Button 
              variant="outline" 
              className="h-14 rounded-2xl border-slate-100 text-slate-600 font-bold hover:bg-slate-50"
              onClick={() => initiateAnonymousSignIn(auth)}
            >
              <UserCircle className="w-5 h-5 mr-2" />
              Qonaq kimi davam et
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
