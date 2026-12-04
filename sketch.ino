#include <TinyGPSPlus.h>

// BUTTONS
#define RED_BUTTON 4
#define GREEN_BUTTON 5

// OUTPUTS
#define LED_PIN 25
#define BUZZER_PIN 18

// GPS
#define GPS_RX 16
#define GPS_TX 17

TinyGPSPlus gps;
HardwareSerial gpsSerial(2);

// SYSTEM
bool sosActive = false;
bool buzzerOn = false;

unsigned long lastBeep = 0;
unsigned long lastGPSPrint = 0;

const unsigned long BEEP_INTERVAL = 300;

// BUTTON DEBOUNCE
bool oldRed = HIGH;
bool oldGreen = HIGH;

unsigned long redTimer = 0;
unsigned long greenTimer = 0;

bool checkButton(int pin, bool &oldState,
                 unsigned long &timer) {

  bool reading = digitalRead(pin);

  if (reading != oldState) {
    oldState = reading;
    timer = millis();
  }

  if (reading == LOW && millis() - timer > 50) {
    timer = millis() + 100000;
    return true;
  }

  if (reading == HIGH && millis() > timer) {
    timer = millis();
  }

  return false;
}

void setup() {

  Serial.begin(115200);

  pinMode(RED_BUTTON, INPUT_PULLUP);
  pinMode(GREEN_BUTTON, INPUT_PULLUP);

  pinMode(LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);

  digitalWrite(LED_PIN, LOW);
  noTone(BUZZER_PIN);

  gpsSerial.begin(9600, SERIAL_8N1, GPS_RX, GPS_TX);

  Serial.println("ESP32 SOS WRISTBAND");
  Serial.println("SYSTEM READY");
  Serial.println("GPS INITIALIZING");
}

void loop() {

  // GPS DATA
  while (gpsSerial.available()) {
    gps.encode(gpsSerial.read());
  }

  // RED BUTTON - ACTIVATE SOS
  if (checkButton(RED_BUTTON, oldRed, redTimer)) {

    if (!sosActive) {
      activateSOS();
    }
  }

  // GREEN BUTTON - CANCEL SOS
  if (checkButton(GREEN_BUTTON, oldGreen, greenTimer)) {

    if (sosActive) {
      cancelSOS();
    }
  }

  // BUZZER ALARM
  if (sosActive) {

    if (millis() - lastBeep >= BEEP_INTERVAL) {

      lastBeep = millis();
      buzzerOn = !buzzerOn;

      if (buzzerOn) {
        tone(BUZZER_PIN, 2000);
      } else {
        noTone(BUZZER_PIN);
      }
    }
  }

  // GPS STATUS
  if (millis() - lastGPSPrint >= 2000) {

    lastGPSPrint = millis();

    if (gps.location.isValid()) {

      Serial.print("LATITUDE: ");
      Serial.println(gps.location.lat(), 6);

      Serial.print("LONGITUDE: ");
      Serial.println(gps.location.lng(), 6);

    } else {
      Serial.println("WAITING FOR GPS FIX");
    }
  }
}

void activateSOS() {

  sosActive = true;
  buzzerOn = true;
  lastBeep = millis();

  digitalWrite(LED_PIN, HIGH);
  tone(BUZZER_PIN, 2000);

  Serial.println("!!! SOS ACTIVATED !!!");
}

void cancelSOS() {

  sosActive = false;
  buzzerOn = false;

  digitalWrite(LED_PIN, LOW);
  noTone(BUZZER_PIN);

  Serial.println("SOS CANCELLED");
  Serial.println("SYSTEM READY");
}