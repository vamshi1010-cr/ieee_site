import React from "react";
import SocietyPage from "./SocietyPage";

const leadership = [
  { name: "Sadhika", position: "Chair", image: "/images/2026/pes-chair.webp" },
  { name: "Keerthi Sai Varshini Seelam", position: "Vice Chair", image: "/images/2026/pes-vc.webp" },
];

const juniorEB = [
  { name: "Keerthana Sharon Pasam" },
  { name: "Jangam Eshwar" },
  { name: "Mohan Sai Ganesh" },
  { name: "Mandela Sai Venkata Kaushi" },
  { name: "Kohana Majumdar" },
  { name: "G Akshay" },
  { name: "Nenavath Keerthana" },
  { name: "Gitta Gunasrikar" },
  { name: "N Chohan Anirudh Reddy" },
  { name: "K Rishabh" },
];

export default function PowerEnergySociety() {
  return (
    <SocietyPage
      name="Power and Energy Society"
      abbr="PES"
      description="The CBIT IEEE Student Chapter's Power & Energy Society (PES) branch ignites your passion for the world that energizes our lives. Aligned with the esteemed IEEE PES, we delve into the intricacies of electric power and energy. Explore a vast spectrum of topics, from power system planning and control to the future of renewable energy sources like solar and wind. Gain access to valuable publications, connect with industry professionals, and participate in workshops and conferences. Sharpen your skills through mentorship and potentially contribute to shaping sustainable energy solutions. Join our dynamic community and become a part of the revolution in power and energy!"
      eventsBy="Power and Energy Society"
      leadership={leadership}
      juniorEB={juniorEB}
    />
  );
}
