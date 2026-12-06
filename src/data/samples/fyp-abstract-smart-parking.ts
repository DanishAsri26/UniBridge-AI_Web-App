import type { Sample } from "./types";

/**
 * FYP abstract sample for the Viva Simulator.
 *
 * Fictional project. It leaves a few gaps on purpose so a Strict FYP Panel has
 * something to probe: small test set, rain only simulated, no comparison
 * with camera-based systems, cost per bay not justified, short user study.
 */
export const fypAbstractSmartParking: Sample = {
  id: "fyp-abstract-smart-parking",
  feature: "viva",
  title: "FYP abstract: IoT Smart Parking for Campus",
  subtitle: "Strict FYP Panel · 3 questions",
  lang: "en",
  defaults: { vivaPersona: "strict-fyp-panel" },
  text: `Final Year Project Abstract
Bachelor of Computer Science (Hons.), Faculty of Computing
Title: An IoT-Based Smart Parking Guidance System for University Campuses

Students and staff at our campus spend an average of 12 minutes looking for a parking bay during peak hours (8:00 to 10:00 am), based on a survey of 64 respondents. This causes late arrivals to lectures, traffic jams near the faculty buildings and wasted fuel. This project designs and builds a low-cost Internet of Things (IoT) system that detects which parking bays are free and shows the live status to drivers before they enter the car park.

Each bay is fitted with an HC-SR04 ultrasonic sensor connected to an ESP32 microcontroller. The ESP32 sends the bay status every 5 seconds to a cloud server using the MQTT protocol. A Firebase Realtime Database stores the status, and a mobile-friendly web dashboard shows a colour-coded map of free and occupied bays. An LED display at the car park entrance shows the number of free bays in each zone. Ultrasonic sensors were chosen over cameras because they are cheaper, need less processing power and are not affected by low light at night.

A prototype covering 20 bays in the Faculty of Computing car park was tested over two weeks. Detection accuracy was 96% in dry conditions over 50 trials. In 50 trials with simulated rain from a water sprayer, accuracy dropped to 88%, mainly because of false readings from water droplets on the sensor. The average delay from a car parking to the dashboard update was 2.3 seconds. In a one-week user test with 15 students, average search time fell from 12 minutes to 4 minutes. The estimated hardware cost is RM 38 per bay.

The results show that a low-cost IoT system can reduce parking search time on campus. Future work includes a waterproof sensor housing, a mobile app with push notifications and integration with the university's student ID system for reserved bays.

Keywords: Internet of Things, smart parking, ultrasonic sensor, ESP32, MQTT, Firebase`,
};
