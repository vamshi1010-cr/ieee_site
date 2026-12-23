import React from "react";
import SocietyPage from "./SocietyPage";

const leadership = [
  { name: "Aastha Monde", position: "Chair", image: "/images/2026/sps-chair.webp" },
  { name: "Deepika", position: "Vice Chair", image: "/images/2026/sps-vc.webp" },
];

const juniorEB = [
  { name: "Harshitha" },
  { name: "Jyothi Saranya" },
  { name: "Purna Sri" },
  { name: "Kshethra" },
  { name: "Shahid" },
  { name: "Phanindra" },
  { name: "Prasanna" },
  { name: "Suresh" },
  { name: "Gundagani Karuna" },
];

export default function SignalProcessingSociety() {
  return (
    <SocietyPage
      name="Signal Processing Society"
      abbr="SPS"
      description="The CBIT IEEE Student Chapter's Signal Processing Society (SPS) branch fuels your passion for analyzing, interpreting, and manipulating signals — the building blocks of audio, speech, images, and more. Aligned with the world's leading IEEE SPS, we offer a comprehensive exploration of this dynamic field. From core signal and image processing to cutting-edge applications in speech, audio, multimedia, and communication, you'll gain access to valuable resources, connect with experts, and participate in workshops and conferences. Sharpen your skills, gain insights through mentorship, and potentially contribute to groundbreaking research."
      eventsBy="Signal Processing Society"
      leadership={leadership}
      juniorEB={juniorEB}
    />
  );
}
