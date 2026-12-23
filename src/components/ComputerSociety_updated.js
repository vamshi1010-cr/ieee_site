import React from "react";
import SocietyPage from "./SocietyPage";

const leadership = [
  { name: "Kaushik Ram Reddy", position: "Chair", image: "/images/2026/cs-chair.webp" },
  { name: "Vaishnav Karthikeya", position: "Vice Chair", image: "/images/2026/cs-vc.webp" },
];

const juniorEB = [
  { name: "Abhinav Bharadwaj Mangu" },
  { name: "Duddala Krishna Tejashwini" },
  { name: "Manogna Tirumani" },
  { name: "Umme Habeeba" },
  { name: "Naga Vaishnav Karthik" },
  { name: "Uday Rayavarapu" },
  { name: "R Sayi Parthu" },
  { name: "Tanish Jami" },
  { name: "Venkata Niranth Korivi" },
  { name: "Chappidi Venkata Ram Aneesh" },
  { name: "Yajnesh Kollipara" },
  { name: "Nihar Eti" },
];

export default function ComputerSociety() {
  return (
    <SocietyPage
      name="Computer Society"
      abbr="CS"
      description="Aligned with the world's leading IEEE Computer Society, the CBIT IEEE CS branch empowers your exploration of computing. Delve into a vast array of topics, from fundamentals to cutting-edge AI and Machine Learning. Access valuable IEEE CS publications, network with professionals, and participate in workshops and hackathons. Gain career guidance, mentorship, and leadership opportunities. Join our passionate community and embark on a transformative journey in computing!"
      eventsBy="Computer Society"
      leadership={leadership}
      juniorEB={juniorEB}
    />
  );
}
