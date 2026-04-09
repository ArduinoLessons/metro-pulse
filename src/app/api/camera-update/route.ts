
import { NextResponse } from 'next/server';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';

// API handles POST requests from ESP32-CAM
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { stationId, detectedCount } = body;

    if (!stationId || detectedCount === undefined) {
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
    }

    // Initialize Firebase if not already
    const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
    const db = getFirestore(app);

    // Map count to congestion levels
    // 0-2 Lego: low, 3-5 Lego: medium, 6+ Lego: high
    let level = 'low';
    if (detectedCount >= 3 && detectedCount <= 5) level = 'medium';
    if (detectedCount > 5) level = 'high';
    if (detectedCount > 10) level = 'very high';

    const scheduleId = `${stationId.replace(/\s+/g, '')}_Live`;
    const scheduleRef = doc(db, 'schedules', scheduleId);

    await setDoc(scheduleRef, {
      id: scheduleId,
      stationId,
      timeInterval: "LIVE_CAM",
      frequencyMinutes: 3,
      manualCongestionLevel: level,
      detectedCount, // Store raw sensor data
      lastUpdated: new Date().toISOString(),
      source: "ESP32-CAM"
    }, { merge: true });

    return NextResponse.json({ success: true, level });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
