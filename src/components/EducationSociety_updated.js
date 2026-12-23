import React from "react";
import SocietyPage from "./SocietyPage";

const leadership = [
  { name: "Deekshith Vemana", position: "Chair", image: "/images/2026/es-chair.webp" },
  { name: "Deepak Kumar", position: "Vice Chair", image: "/images/2026/es-vc.webp" },
];

const juniorEB = [
  { name: "Tanishq Hardayal" },
  { name: "Thoutam Rishi" },
  { name: "M Sujay Praneeth Reddy" },
  { name: "Shaik Kauser Farhaan" },
  { name: "Diya Agarwal" },
  { name: "Rajulapati Ekta Purnima" },
  { name: "Kurella Lahari Priya" },
  { name: "Vysyaraju Nidyathi" },
  { name: "L. Sreesha Reddy" },
  { name: "Md Parvez" },
  { name: "Gelella Varthika Reddy" },
];

export default function EducationSociety() {
  return (
    <SocietyPage
      name="Education Society"
      abbr="ES"
      description="Fuel your passion for education and empower the next generation of engineers and computer scientists with the CBIT IEEE Education Society branch! Aligned with the world-renowned IEEE EdSoc, we provide a dynamic platform for educators to connect, collaborate, and grow. Immerse yourself in a vibrant community of passionate educators, researchers, and industry professionals. Sharpen your skills through workshops, webinars, and summer institutes, exploring innovative teaching methodologies and accessing a wealth of resources designed to boost student engagement and learning outcomes. Together, let's ensure students are equipped with the knowledge and skills necessary to thrive in the ever-evolving world."
      eventsBy="Education Society"
      leadership={leadership}
      juniorEB={juniorEB}
    />
  );
}
