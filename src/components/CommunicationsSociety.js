import React from "react";
import SocietyPage from "./SocietyPage";

const leadership = [
  { name: "Natalie Sasha", position: "Chair", image: "/images/2026/comsoc-chair.webp" },
  { name: "Abhinaya", position: "Vice Chair", image: "/images/2026/comsoc-vc.webp" },
];

const juniorEB = [
  { name: "Gangani Akshara" },
  { name: "Rishab Manga" },
  { name: "Jetty Vishal" },
  { name: "Yajnesh Kollipara" },
  { name: "Vpriyal Girish Panchariya" },
  { name: "Saanvi Ponagoti" },
  { name: "Nandi Greeshma Reddy" },
  { name: "R. Pragathi" },
  { name: "Sai Siri Vennela" },
  { name: "Tamanna" },
  { name: "Deepani Dhanunjay" },
  { name: "Vishlesh Samala" },
];

export default function CommunicationsSociety() {
  return (
    <SocietyPage
      name="Communications Society"
      abbr="ComSoc"
      description="Networks, wireless and everything that keeps people connected: learn and build with the IEEE CBIT ComSoc chapter."
      eventsBy="Communications Society"
      leadership={leadership}
      juniorEB={juniorEB}
    />
  );
}
