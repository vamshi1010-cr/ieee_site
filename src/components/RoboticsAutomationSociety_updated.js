import React from "react";
import SocietyPage from "./SocietyPage";

const leadership = [
  { name: "Kishore Reddy", position: "Chair", image: "/images/2026/ras-chair.webp" },
  { name: "Nooka Pragna", position: "Vice Chair", image: "/images/2026/ras-vc.webp" },
];

const juniorEB = [
  { name: "Hadassah Pesaramilli" },
  { name: "Tanmay Rangoju" },
  { name: "Naga Vaishnav Karthikeya" },
  { name: "Rithwik Reddy Pinreddy" },
  { name: "Sai Nihanth" },
  { name: "Pavani" },
  { name: "Mohammed Haneef" },
  { name: "Sowjanya Vankudothu" },
  { name: "K. Sri Ragha Sudha" },
  { name: "Tudigani Kshethra" },
];

export default function RoboticsAutomationSociety() {
  return (
    <SocietyPage
      name="Robotics and Automation Society"
      abbr="RAS"
      description="The IEEE Robotics and Automation Society (IEEE RAS) is a global community dedicated to advancing innovation, education, and fundamental research in robotics and automation. IEEE RAS fosters the development and dissemination of scientific knowledge in these fields, supporting the professional growth of its members and promoting the impact of robotics and automation on society. Through conferences, publications, and technical activities, IEEE RAS connects professionals, researchers, and students, enabling collaboration and the exchange of ideas to drive technological advancements and address real-world challenges in robotics and automation."
      eventsBy="Robotics and Automation Society"
      leadership={leadership}
      juniorEB={juniorEB}
    />
  );
}
