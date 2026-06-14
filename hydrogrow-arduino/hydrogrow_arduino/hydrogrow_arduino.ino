/*
  HydroGrow Pro - Arduino Uno Equipment Controller
  
  Controls all pumps and fans.
  Receives commands from ESP32 via Serial.
  Sends acknowledgments back to ESP32.
  
  Libraries needed:
  - None (pure Arduino)
*/

// ─── PIN DEFINITIONS ──────────────────────────────────────────
// Pumps (Relay Module — LOW = ON for most relay boards)
#define MAIN_PUMP_PIN       2    // Main circulation pump - 24/7
#define NUTRIENT_A_PIN      3    // Nutrient A dosing pump
#define NUTRIENT_B_PIN      4    // Nutrient B dosing pump
#define PH_UP_PIN           5    // pH Up pump
#define PH_DOWN_PIN         6    // pH Down pump
#define COOLING_PUMP_PIN    7    // Cooling water pump (intake mesh)
#define MIST_SPRAY_PIN      8    // Mist spray pump

// Fans (PWM or relay)
#define INTAKE_FAN_PIN      9    // Intake fan (PWM capable)
#define OUTTAKE_FAN_PIN     10   // Exhaust fan (PWM capable)

// Status LED
#define LED_STATUS_PIN      13
#define LED_COMMS_PIN       12

// ─── RELAY LOGIC ──────────────────────────────────────────────
// Most relay modules: LOW = ON, HIGH = OFF
// Change to false if your relay is active-HIGH
#define RELAY_ON  LOW
#define RELAY_OFF HIGH

// ─── STATE ────────────────────────────────────────────────────
struct EquipmentState {
  bool mainPump = true;      // Always on by default
  bool nutrientA = false;
  bool nutrientB = false;
  bool phUp = false;
  bool phDown = false;
  bool coolingPump = false;
  bool mistSpray = false;
  int  intakeFanSpeed = 75;  // 0-100%
  int  outtakeFanSpeed = 60; // 0-100%
  bool intakeFan = true;
  bool outtakeFan = true;
};

EquipmentState state;

// Timed operations
struct TimedOp {
  bool active = false;
  unsigned long startTime = 0;
  unsigned long duration = 0; // ms
  int pin = -1;
  String equipment = "";
};

TimedOp timedOps[8];
int timedOpCount = 0;

// Serial buffer
String inputBuffer = "";
unsigned long lastHeartbeat = 0;
unsigned long lastStatusSend = 0;

// ─── SETUP ────────────────────────────────────────────────────
void setup() {
  Serial.begin(9600);

  // Setup relay pins
  int relayPins[] = {
    MAIN_PUMP_PIN, NUTRIENT_A_PIN, NUTRIENT_B_PIN,
    PH_UP_PIN, PH_DOWN_PIN, COOLING_PUMP_PIN, MIST_SPRAY_PIN
  };
  for (int pin : relayPins) {
    pinMode(pin, OUTPUT);
    digitalWrite(pin, RELAY_OFF); // Start with all OFF
  }

  // Fan pins (PWM)
  pinMode(INTAKE_FAN_PIN, OUTPUT);
  pinMode(OUTTAKE_FAN_PIN, OUTPUT);

  // LED pins
  pinMode(LED_STATUS_PIN, OUTPUT);
  pinMode(LED_COMMS_PIN, OUTPUT);

  // Turn on main pump immediately (24/7)
  activateRelay(MAIN_PUMP_PIN, true);
  state.mainPump = true;

  // Set initial fan speeds
  setFanSpeed(INTAKE_FAN_PIN, state.intakeFanSpeed);
  setFanSpeed(OUTTAKE_FAN_PIN, state.outtakeFanSpeed);

  // Startup blink
  for (int i = 0; i < 3; i++) {
    digitalWrite(LED_STATUS_PIN, HIGH);
    delay(100);
    digitalWrite(LED_STATUS_PIN, LOW);
    delay(100);
  }

  Serial.println("READY:arduino:v1.0");
  sendStatus("mainPump", "ON", "1");
}

// ─── MAIN LOOP ────────────────────────────────────────────────
void loop() {
  // Read serial commands from ESP32
  readSerialCommands();

  // Handle timed operations (auto-off after duration)
  processTimedOps();

  // Send heartbeat every 30 seconds
  if (millis() - lastHeartbeat >= 30000) {
    Serial.println("HEARTBEAT:alive");
    lastHeartbeat = millis();
  }

  // Send full status every 60 seconds
  if (millis() - lastStatusSend >= 60000) {
    sendFullStatus();
    lastStatusSend = millis();
  }

  // Status LED blink (online indicator)
  if (millis() % 2000 < 100) {
    digitalWrite(LED_STATUS_PIN, HIGH);
  } else {
    digitalWrite(LED_STATUS_PIN, LOW);
  }

  delay(10);
}

// ─── SERIAL COMMAND READER ────────────────────────────────────
void readSerialCommands() {
  while (Serial.available()) {
    char c = Serial.read();

    if (c == '\n') {
      inputBuffer.trim();
      if (inputBuffer.length() > 0) {
        processCommand(inputBuffer);
        // Comms LED flash
        digitalWrite(LED_COMMS_PIN, HIGH);
        delay(50);
        digitalWrite(LED_COMMS_PIN, LOW);
      }
      inputBuffer = "";
    } else {
      inputBuffer += c;
    }
  }
}

// ─── COMMAND PROCESSOR ────────────────────────────────────────
// Format: CMD:<equipment>:<value_json_string>
// Examples:
//   CMD:mainPump:{"on":true}
//   CMD:nutrientA:{"on":true,"duration":3000}
//   CMD:intakeFan:{"on":true,"speed":80}
//   CMD:phUp:{"on":true,"dose":2}

void processCommand(String cmd) {
  if (!cmd.startsWith("CMD:")) return;

  // Parse CMD:<equipment>:<json>
  int firstColon = cmd.indexOf(':', 4);
  if (firstColon == -1) return;

  String equipment = cmd.substring(4, firstColon);
  String jsonStr = cmd.substring(firstColon + 1);

  // Simple JSON parser (no library needed for basic use)
  bool onValue = extractBool(jsonStr, "on");
  int speed = extractInt(jsonStr, "speed");
  int duration = extractInt(jsonStr, "duration");
  float dose = extractFloat(jsonStr, "dose");

  // Route to appropriate handler
  if (equipment == "mainPump") {
    handleMainPump(onValue);
  } else if (equipment == "nutrientA") {
    handleDosePump(NUTRIENT_A_PIN, "nutrientA", onValue, duration > 0 ? duration : 3000);
  } else if (equipment == "nutrientB") {
    handleDosePump(NUTRIENT_B_PIN, "nutrientB", onValue, duration > 0 ? duration : 3000);
  } else if (equipment == "phUp") {
    handleDosePump(PH_UP_PIN, "phUp", onValue, duration > 0 ? duration : 2000);
  } else if (equipment == "phDown") {
    handleDosePump(PH_DOWN_PIN, "phDown", onValue, duration > 0 ? duration : 2000);
  } else if (equipment == "intakeFan") {
    handleFan(INTAKE_FAN_PIN, "intakeFan", onValue, speed > 0 ? speed : state.intakeFanSpeed);
  } else if (equipment == "outtakeFan") {
    handleFan(OUTTAKE_FAN_PIN, "outtakeFan", onValue, speed > 0 ? speed : state.outtakeFanSpeed);
  } else if (equipment == "coolingPump") {
    handleSimplePump(COOLING_PUMP_PIN, "coolingPump", onValue);
  } else if (equipment == "mistSpray") {
    handleDosePump(MIST_SPRAY_PIN, "mistSpray", onValue,
      duration > 0 ? duration : 30000); // 30 second default
  } else if (equipment == "autoMode") {
    // Just acknowledge — auto logic runs on ESP32
    sendStatus("autoMode", onValue ? "AUTO" : "MANUAL", "");
  }
}

// ─── EQUIPMENT HANDLERS ───────────────────────────────────────

void handleMainPump(bool on) {
  // Main pump is always ON (safety — don't allow OFF)
  activateRelay(MAIN_PUMP_PIN, true);
  state.mainPump = true;
  sendStatus("mainPump", "ON", "1");
}

void handleDosePump(int pin, String name, bool on, int durationMs) {
  if (on) {
    activateRelay(pin, true);
    addTimedOp(pin, name, durationMs);
    sendStatus(name, "ON", String(durationMs) + "ms");
  } else {
    activateRelay(pin, false);
    removeTimedOp(pin);
    sendStatus(name, "OFF", "0");
  }
}

void handleSimplePump(int pin, String name, bool on) {
  activateRelay(pin, on);
  sendStatus(name, on ? "ON" : "OFF", on ? "1" : "0");
}

void handleFan(int pin, String name, bool on, int speedPct) {
  if (on) {
    setFanSpeed(pin, speedPct);
    if (name == "intakeFan") state.intakeFanSpeed = speedPct;
    else state.outtakeFanSpeed = speedPct;
    sendStatus(name, "ON", String(speedPct));
  } else {
    setFanSpeed(pin, 0);
    sendStatus(name, "OFF", "0");
  }
}

// ─── RELAY CONTROL ────────────────────────────────────────────
void activateRelay(int pin, bool on) {
  digitalWrite(pin, on ? RELAY_ON : RELAY_OFF);
}

// ─── FAN SPEED (PWM) ──────────────────────────────────────────
void setFanSpeed(int pin, int speedPct) {
  speedPct = constrain(speedPct, 0, 100);
  int pwmValue = map(speedPct, 0, 100, 0, 255);
  analogWrite(pin, pwmValue);
}

// ─── TIMED OPERATIONS ─────────────────────────────────────────
void addTimedOp(int pin, String equipment, int durationMs) {
  // Find empty slot
  for (int i = 0; i < 8; i++) {
    if (!timedOps[i].active || timedOps[i].pin == pin) {
      timedOps[i].active = true;
      timedOps[i].startTime = millis();
      timedOps[i].duration = durationMs;
      timedOps[i].pin = pin;
      timedOps[i].equipment = equipment;
      return;
    }
  }
}

void removeTimedOp(int pin) {
  for (int i = 0; i < 8; i++) {
    if (timedOps[i].pin == pin) {
      timedOps[i].active = false;
    }
  }
}

void processTimedOps() {
  for (int i = 0; i < 8; i++) {
    if (!timedOps[i].active) continue;

    if (millis() - timedOps[i].startTime >= timedOps[i].duration) {
      // Timer expired — turn off
      activateRelay(timedOps[i].pin, false);
      sendStatus(timedOps[i].equipment, "OFF", "0");
      Serial.printf("⏰ Timer expired: %s\n", timedOps[i].equipment.c_str());
      timedOps[i].active = false;
    }
  }
}

// ─── STATUS COMMUNICATION ─────────────────────────────────────
void sendStatus(String equipment, String status, String value) {
  // Format: ACK:<equipment>:<status>:<value>
  String msg = "ACK:" + equipment + ":" + status + ":" + value;
  Serial.println(msg);
}

void sendFullStatus() {
  sendStatus("mainPump", "ON", "1");
  sendStatus("intakeFan", state.intakeFan ? "ON" : "OFF",
    String(state.intakeFanSpeed));
  sendStatus("outtakeFan", state.outtakeFan ? "ON" : "OFF",
    String(state.outtakeFanSpeed));
  sendStatus("coolingPump", state.coolingPump ? "ON" : "OFF", "");
  sendStatus("nutrientA", state.nutrientA ? "ON" : "OFF", "");
  sendStatus("nutrientB", state.nutrientB ? "ON" : "OFF", "");
  sendStatus("phUp", state.phUp ? "ON" : "OFF", "");
  sendStatus("phDown", state.phDown ? "ON" : "OFF", "");
  sendStatus("mistSpray", state.mistSpray ? "ON" : "OFF", "");
}

// ─── JSON HELPERS ─────────────────────────────────────────────
bool extractBool(String json, String key) {
  String search = "\"" + key + "\":";
  int idx = json.indexOf(search);
  if (idx == -1) return false;
  int valStart = idx + search.length();
  String rest = json.substring(valStart);
  rest.trim();
  return rest.startsWith("true") || rest.startsWith("1");
}

int extractInt(String json, String key) {
  String search = "\"" + key + "\":";
  int idx = json.indexOf(search);
  if (idx == -1) return 0;
  int valStart = idx + search.length();
  return json.substring(valStart).toInt();
}

float extractFloat(String json, String key) {
  String search = "\"" + key + "\":";
  int idx = json.indexOf(search);
  if (idx == -1) return 0.0;
  int valStart = idx + search.length();
  return json.substring(valStart).toFloat();
}