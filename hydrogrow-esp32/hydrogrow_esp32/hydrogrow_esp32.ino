/*
  HydroGrow Pro - ESP32 Main Firmware
  
  Reads all sensors and sends to Firebase Realtime Database.
  Reads commands from Firebase and relays to Arduino via Serial.
  
  Libraries needed (install via Arduino IDE Library Manager):
  - Firebase ESP Client by Mobizt
  - DHT sensor library by Adafruit
  - OneWire by Paul Stoffregen
  - DallasTemperature by Miles Burton
  - ArduinoJson by Benoit Blanchon
*/

#include <Arduino.h>
#include <WiFi.h>
#include <FirebaseESP32.h>
#include <DHT.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <ArduinoJson.h>
#include <HardwareSerial.h>
#include "config.h"

// ─── Firebase Objects ─────────────────────────────────────────
FirebaseData fbdo;
FirebaseData fbStream;
FirebaseAuth fbAuth;
FirebaseConfig fbConfig;

// ─── Sensor Objects ───────────────────────────────────────────
DHT dht(DHT_PIN, DHT_TYPE);
OneWire oneWire(WATER_TEMP_PIN);
DallasTemperature waterTempSensor(&oneWire);

// ─── Serial to Arduino ────────────────────────────────────────
HardwareSerial ArduinoSerial(2); // UART2

// ─── State ───────────────────────────────────────────────────
float pH = 7.0;
float tds = 0;
float waterTemp = 25.0;
float humidity = 65.0;
float airTemp = 25.0;
bool autoMode = true;
bool lightOn = true;

unsigned long lastSensorRead = 0;
unsigned long lastFirebaseSend = 0;

// pH reading buffer for averaging
float phBuffer[10];
int phBufferIndex = 0;
bool phBufferFull = false;

// ─── SETUP ────────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);
  ArduinoSerial.begin(SERIAL_BAUD, SERIAL_8N1, ARDUINO_RX_PIN, ARDUINO_TX_PIN);

  Serial.println("🌿 HydroGrow ESP32 Starting...");

  // Init sensors
  dht.begin();
  waterTempSensor.begin();

  // Connect WiFi
  connectWiFi();

  // Connect Firebase
  connectFirebase();

  // Start streaming commands
  startCommandStream();

  Serial.println("✅ HydroGrow ESP32 Ready!");
}

// ─── MAIN LOOP ────────────────────────────────────────────────
void loop() {
  unsigned long now = millis();

  // Read sensors
  if (now - lastSensorRead >= SENSOR_READ_INTERVAL) {
    readAllSensors();
    lastSensorRead = now;
  }

  // Send to Firebase
  if (now - lastFirebaseSend >= FIREBASE_SEND_INTERVAL) {
    sendSensorsToFirebase();
    lastFirebaseSend = now;
  }

  // Handle Firebase stream (commands)
  if (Firebase.ready()) {
    handleCommandStream();
  }

  // Read from Arduino (status updates)
  readArduinoSerial();

  // Reconnect if needed
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("⚠️ WiFi disconnected, reconnecting...");
    connectWiFi();
  }

  delay(10);
}

// ─── WIFI ─────────────────────────────────────────────────────
void connectWiFi() {
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to WiFi");
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ WiFi connected: " + WiFi.localIP().toString());
  } else {
    Serial.println("\n❌ WiFi failed, retrying in loop...");
  }
}

// ─── FIREBASE ─────────────────────────────────────────────────
void connectFirebase() {
  fbConfig.host = FIREBASE_HOST;
  fbConfig.signer.tokens.legacy_token = FIREBASE_AUTH;
  fbConfig.timeout.serverResponse = 10 * 1000;

  Firebase.begin(&fbConfig, &fbAuth);
  Firebase.reconnectWiFi(true);

  // Write online status
  Firebase.setBool(fbdo,
    String("systems/") + SYSTEM_ID + "/status/online",
    true
  );
  Firebase.setInt(fbdo,
    String("systems/") + SYSTEM_ID + "/status/lastBoot",
    millis()
  );

  Serial.println("✅ Firebase connected");
}

// ─── SENSORS ──────────────────────────────────────────────────
void readAllSensors() {
  readPH();
  readTDS();
  readWaterTemp();
  readDHT();
  checkLightStatus();
}

void readPH() {
  // Read pH voltage (10 samples averaged)
  float voltage = 0;
  for (int i = 0; i < 10; i++) {
    voltage += analogRead(PH_SENSOR_PIN) * (3.3 / 4095.0);
    delay(10);
  }
  voltage /= 10.0;

  // Convert voltage to pH (calibrate these values for your sensor)
  float rawPH = 7.0 + (PH_NEUTRAL_VOLTAGE - voltage) / 0.18;
  rawPH = constrain(rawPH, 0.0, 14.0);

  // Add to rolling buffer
  phBuffer[phBufferIndex] = rawPH;
  phBufferIndex = (phBufferIndex + 1) % 10;
  if (phBufferIndex == 0) phBufferFull = true;

  // Average
  float sum = 0;
  int count = phBufferFull ? 10 : phBufferIndex;
  for (int i = 0; i < count; i++) sum += phBuffer[i];
  pH = sum / count;

  Serial.printf("pH: %.2f (voltage: %.3fV)\n", pH, voltage);
}

void readTDS() {
  // Read TDS (multiple samples)
  float voltage = 0;
  for (int i = 0; i < 30; i++) {
    voltage += analogRead(TDS_SENSOR_PIN) * (TDS_VREF / 4095.0);
    delay(10);
  }
  voltage /= 30.0;

  // Temperature compensation
  float compensationCoeff = 1.0 + TDS_SCOEF * (waterTemp - 25.0);
  float compensatedVoltage = voltage / compensationCoeff;

  // Convert to TDS ppm
  tds = (133.42 * pow(compensatedVoltage, 3)
        - 255.86 * pow(compensatedVoltage, 2)
        + 857.39 * compensatedVoltage) * 0.5;
  tds = constrain(tds, 0, 3000);

  Serial.printf("TDS: %.0f ppm\n", tds);
}

void readWaterTemp() {
  waterTempSensor.requestTemperatures();
  float temp = waterTempSensor.getTempCByIndex(0);
  if (temp != DEVICE_DISCONNECTED_C) {
    waterTemp = temp;
  }
  Serial.printf("Water Temp: %.1f°C\n", waterTemp);
}

void readDHT() {
  float h = dht.readHumidity();
  float t = dht.readTemperature();

  if (!isnan(h)) humidity = h;
  if (!isnan(t)) airTemp = t;

  Serial.printf("Air: %.1f°C, Humidity: %.1f%%\n", airTemp, humidity);
}

void checkLightStatus() {
  // Check current hour for light schedule (simple example)
  // In production, read schedule from Firebase config
  int hour = (millis() / 3600000) % 24; // rough hour estimate
  lightOn = (hour >= 6 && hour < 22);
}

// ─── FIREBASE SEND ────────────────────────────────────────────
void sendSensorsToFirebase() {
  if (!Firebase.ready()) return;

  String basePath = String("systems/") + SYSTEM_ID + "/sensors";

  // Use FirebaseJson for atomic update
  FirebaseJson json;
  json.set("ph", pH);
  json.set("tds", (int)tds);
  json.set("waterTemp", waterTemp);
  json.set("humidity", humidity);
  json.set("airTemp", airTemp);
  json.set("lightOn", lightOn);
  json.set("updatedAt/.sv", "timestamp");  // Server timestamp

  if (Firebase.updateNode(fbdo, basePath.c_str(), json)) {
    Serial.println("✅ Sensors sent to Firebase");
  } else {
    Serial.printf("❌ Firebase send failed: %s\n", fbdo.errorReason().c_str());
  }
}

// ─── COMMAND STREAM ───────────────────────────────────────────
void startCommandStream() {
  String path = String("systems/") + SYSTEM_ID + "/commands";

  if (!Firebase.beginStream(fbStream, path.c_str())) {
    Serial.printf("❌ Stream begin failed: %s\n", fbStream.errorReason().c_str());
  } else {
    Serial.println("✅ Firebase command stream started");
  }
}

void handleCommandStream() {
  if (!Firebase.readStream(fbStream)) return;
  if (fbStream.streamTimeout()) {
    Serial.println("⚠️ Stream timeout, reconnecting...");
    return;
  }
  if (!fbStream.streamAvailable()) return;

  Serial.println("📨 New command received");
  FirebaseJson &json = fbStream.jsonObject();
  FirebaseJsonData data;

  // Parse all equipment commands and forward to Arduino
  const char* equipKeys[] = {
    "mainPump", "nutrientA", "nutrientB", "phUp", "phDown",
    "intakeFan", "outtakeFan", "coolingPump", "mistSpray", "autoMode"
  };

  for (const char* key : equipKeys) {
    if (json.get(data, key) && data.type == "object") {
      FirebaseJson equipJson;
      equipJson.setJsonData(data.to<String>());

      FirebaseJsonData valueData;
      if (equipJson.get(valueData, "value")) {
        sendCommandToArduino(key, valueData.to<String>());
      }
    }
  }
}

// ─── ARDUINO COMMUNICATION ────────────────────────────────────
void sendCommandToArduino(const char* equipment, String value) {
  // Protocol: CMD:<equipment>:<value>\n
  String cmd = String("CMD:") + equipment + ":" + value + "\n";
  ArduinoSerial.print(cmd);
  Serial.printf("📤 → Arduino: %s", cmd.c_str());
}

void readArduinoSerial() {
  if (!ArduinoSerial.available()) return;

  String response = ArduinoSerial.readStringUntil('\n');
  response.trim();

  if (response.length() == 0) return;

  Serial.printf("📥 ← Arduino: %s\n", response.c_str());

  // Parse: ACK:<equipment>:<status>:<value>
  // Example: "ACK:mainPump:ON:1" or "ACK:intakeFan:SPEED:75"
  if (response.startsWith("ACK:")) {
    parseArduinoAck(response);
  }
}

void parseArduinoAck(String ack) {
  // Split by ":"
  int first = ack.indexOf(':', 4);
  int second = ack.indexOf(':', first + 1);
  int third = ack.indexOf(':', second + 1);

  if (first == -1) return;

  String equipment = ack.substring(4, first);
  String status = ack.substring(first + 1, second != -1 ? second : ack.length());
  String value = second != -1 ? ack.substring(second + 1) : "";

  // Send acknowledgment to Firebase
  String ackPath = String("systems/") + SYSTEM_ID + "/ack/" + equipment;

  FirebaseJson json;
  json.set("status", status.c_str());
  json.set("value", value.c_str());
  json.set("timestamp/.sv", "timestamp");

  Firebase.updateNode(fbdo, ackPath.c_str(), json);

  // Update equipment state in Firebase
  String equipPath = String("systems/") + SYSTEM_ID + "/equipment/" + equipment;
  FirebaseJson equipJson;
  equipJson.set("on", status == "ON");
  if (value.length() > 0) equipJson.set("speed", value.toInt());

  Firebase.updateNode(fbdo, equipPath.c_str(), equipJson);

  Serial.printf("✅ ACK sent to Firebase: %s = %s\n",
    equipment.c_str(), status.c_str());
}