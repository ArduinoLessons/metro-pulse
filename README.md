# MetroPulse | AI & IoT Metro Bələdçisi

Bu tətbiq Next.js və Firebase üzərində qurulmuş, metrodakı sıxlığı real vaxtda analiz edən bir sistemdir.

## ESP32-CAM İnteqrasiyası

ESP32-CAM modulu Lego fiqurlarını (sərnişinləri) sayır və bu məlumatı tətbiqin API-na göndərir.

### 1. API Endpoint
ESP32 məlumatı bu ünvana göndərməlidir:
`POST /api/camera-update`

Payload formatı:
```json
{
  "stationId": "28 May",
  "detectedCount": 5
}
```

### 2. ESP32-CAM Arduino Kodu
`docs/esp32-cam-sketch.ino` faylında olan kodu Arduino IDE vasitəsilə moduluna yükləyə bilərsən.

### 3. Pitch Üçün İpucu
Təqdimat zamanı Lego fiqurlarının sayını dəyişdikdə, tətbiqdə "Canlı Kamera" (Admin Panel -> Live Log) hissəsində sıxlıq dərəcəsinin avtomatik olaraq **Low, Medium və ya High** olaraq dəyişdiyini göstər.
# metro-pulse
