
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// WiFi Məlumatları
const char* ssid = "WIFI_ADINIZ";
const char* password = "WIFI_SIFRENIZ";

// Next.js API URL (Məsələn: https://metropulse.vercel.app/api/camera-update)
const char* serverName = "https://SENIN_APP_URL.com/api/camera-update";

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi-a qoşuldu!");
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverName);
    http.addHeader("Content-Type", "application/json");

    // LEGO Fiqurlarını sayan sensorun simulyasiyası
    // Burada öz sərnişin sayma alqoritmini yerləşdirə bilərsən
    int legoCount = random(1, 12); 

    StaticJsonDocument<200> doc;
    doc["stationId"] = "28 May";
    doc["detectedCount"] = legoCount;

    String requestBody;
    serializeJson(doc, requestBody);

    int httpResponseCode = http.POST(requestBody);

    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.println(httpResponseCode);
      Serial.println(response);
    } else {
      Serial.print("Xəta baş verdi: ");
      Serial.println(httpResponseCode);
    }
    
    http.end();
  }
  
  // Hər 5 saniyədən bir datanı yenilə
  delay(5000);
}
