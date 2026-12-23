import React from "react";
import SocietyPage from "./SocietyPage";

const leadership = [
  { name: "Banala Sadhika Reddy", position: "Chair", image: "/images/2026/nano-chair.webp" },
  { name: "Pranitha Rathnala", position: "Vice Chair", image: "/images/2026/nano-vc.webp" },
];

const juniorEB = [
  { name: "Sri Krishna Sai Abhishek" },
  { name: "Bandham Abhiram Reddy" },
  { name: "CH Varun Sai" },
  { name: "Nysa" },
  { name: "Nasa Sreekari" },
  { name: "Gajula Harika" },
  { name: "Sama Bhuvana Drithi" },
  { name: "Usilla Sathwika" },
  { name: "Yuga Yasasvi" },
  { name: "Bhavya Pallerla" },
];

export default function NanotechnologyCouncil() {
  return (
    <SocietyPage
      name="Nanotechnology Council"
      abbr="NANO"
      description="Discover nanomaterials, nanodevices and their applications with the IEEE CBIT Nanotechnology Council chapter."
      eventsBy="Nanotechnology Council"
      leadership={leadership}
      juniorEB={juniorEB}
    />
  );
}
