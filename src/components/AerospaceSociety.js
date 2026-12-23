import React from "react";
import SocietyPage from "./SocietyPage";

const leadership = [
  { name: "Jaidev M", position: "Chair", image: "/images/2026/aess-chair.webp" },
  { name: "Guduri Adhvika", position: "Vice Chair", image: "/images/2026/aess-vc.webp" },
];

const juniorEB = [
  { name: "Bandam Abhiram Reddy" },
  { name: "P Laasya Reddy" },
  { name: "Dheemant Chauhan" },
  { name: "J Shraddha" },
  { name: "M.S. Chanakya" },
  { name: "Samala Shashank Goud" },
  { name: "P S R S. Surya Siddhartha" },
  { name: "Rishika Sivani" },
  { name: "Manith" },
  { name: "Lingam Sathvika" },
];

export default function AerospaceSociety() {
  return (
    <SocietyPage
      name="Aerospace and Electronic Systems Society"
      abbr="AESS"
      description="Explore aerospace, radar, navigation and avionics with the IEEE CBIT AESS chapter through talks, workshops and projects."
      eventsBy="Aerospace and Electronic Systems Society"
      leadership={leadership}
      juniorEB={juniorEB}
    />
  );
}
