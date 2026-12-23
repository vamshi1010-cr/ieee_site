import React from "react";
import SocietyPage from "./SocietyPage";

const leadership = [
  { name: "Sanjana", position: "Chair", image: "/images/2026/cas-chair.webp" },
  { name: "Jeetha Sri", position: "Vice Chair", image: "/images/2026/cas-vc.webp" },
];

const juniorEB = [
  { name: "Avula Bindhra" },
  { name: "Sri Vagdevi Panjagala" },
  { name: "B Sri Charan Yadav" },
  { name: "Charan Katkam" },
  { name: "G Aneesh Krishna" },
  { name: "Sai Prabhath Reddy" },
  { name: "Shivansh Ponnala" },
  { name: "P Rishika" },
  { name: "Bolly Aaron Sujal" },
  { name: "Kambham Suma" },
];

export default function CircuitsAndSystemsSociety() {
  return (
    <SocietyPage
      name="Circuits and Systems Society"
      abbr="CAS"
      description="Dive deeper into the building blocks of technology with the CBIT IEEE Circuits and Systems (CAS) branch! Aligned with the world-renowned IEEE CAS society, we offer a comprehensive exploration of this dynamic field. From the fundamentals of analog and digital circuits to cutting-edge applications in integrated circuits, signal processing, communication systems, and even neural networks, you'll gain access to valuable resources, connect with experts, and participate in workshops and conferences. Sharpen your skills through mentorship, potentially contribute to groundbreaking research, and collaborate with industry professionals to bridge the gap between theory and real-world applications."
      eventsBy="Circuits and Systems Society"
      leadership={leadership}
      juniorEB={juniorEB}
    />
  );
}
