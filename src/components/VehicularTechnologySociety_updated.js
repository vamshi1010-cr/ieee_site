import React from "react";
import SocietyPage from "./SocietyPage";

const leadership = [
  { name: "Shifra Alina", position: "Chair", image: "/images/2026/vts-chair.webp" },
  { name: "Anusha", position: "Vice Chair", image: "/images/2026/vts-vc.webp" },
];

const juniorEB = [
  { name: "Rithwik Varma" },
  { name: "Atharva Dhopeshwarkar" },
  { name: "Naikoti Tejasri" },
  { name: "Sri Sai Kangeti" },
  { name: "Netra Kanakam" },
  { name: "Syed Bilal Shakeel Ali" },
  { name: "Yashwanth" },
  { name: "Mohd Fareed Pasha" },
  { name: "Mudili Suresh" },
  { name: "Prasanna Gunnala" },
];

export default function VehicularTechnologySociety() {
  return (
    <SocietyPage
      name="Vehicular Technology Society"
      abbr="VTS"
      description="Accelerate your journey into the future of mobility with CBIT IEEE's Vehicular Technology Society (VTS)! Aligned with the globally recognized IEEE VTS, our chapter brings together passionate students, engineers, and innovators exploring the cutting edge of transportation technology. Dive into a world of intelligent transport systems, electric vehicles, autonomous driving, and V2X communication. Through expert-led workshops, hands-on sessions, and technical talks, VTS equips you with the skills and insights to thrive in a fast-evolving industry. Collaborate with peers and professionals, access exclusive resources, and work on real-world challenges that impact the future of transportation."
      eventsBy="Vehicular Technology Society"
      leadership={leadership}
      juniorEB={juniorEB}
    />
  );
}
