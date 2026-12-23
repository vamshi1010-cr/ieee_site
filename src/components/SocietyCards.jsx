import React from "react";
import Cards from "./Cards";
import "./SocietyCards.css";

const SOCIETIES = [
  { img: "images/soc/aess-logo.jpg", societyName: "Aerospace and Electronic Systems Society", description: "Explore aerospace, radar, navigation and avionics.", link: "aerospace-electronic-systems-society" },
  { img: "images/soc/comsoc-logo.jpg", societyName: "Communications Society", description: "Networks, wireless and everything that keeps people connected.", link: "communications-society" },
  { img: "images/soc/nano-logo.jpg", societyName: "Nanotechnology Council", description: "Discover nanomaterials, nanodevices and their applications.", link: "nanotechnology-council" },
  {
    img:         "images/soc/cas-logo.jpg",
    societyName: "Circuits and Systems Society",
    description: "Building the future, one circuit at a time.",
    link:        "circuits-systems-society",
  },
  {
    img:         "images/soc/cs-logo.jpg",
    societyName: "Computer Society",
    description: "Dive into the future of computing.",
    link:        "computer-society",
  },
  {
    img:         "images/soc/es-logo.jpg",
    societyName: "Education Society",
    description: "Igniting a passion for STEM education.",
    link:        "education-society",
  },
  {
    img:         "images/soc/pes-logo.jpg",
    societyName: "Power and Energy Society",
    description: "Shaping a sustainable future through power systems and energy innovation.",
    link:        "power-energy-society",
  },
  {
    img:         "images/soc/ras-logo.jpg",
    societyName: "Robotics and Automation Society",
    description: "Innovation at the intersection of robotics and automation.",
    link:        "robotics-automation-society",
  },
  {
    img:         "images/soc/sps-logo.jpg",
    societyName: "Signal Processing Society",
    description: "Unveiling the hidden world within signals.",
    link:        "signal-processing-society",
  },
  {
    img:         "images/soc/wie-logo.jpg",
    societyName: "Women in Engineering Society",
    description: "Empowering women to engineer the future.",
    link:        "women-engineering-society",
  },
  {
    img:         "images/soc/vts-logo.jpg",
    societyName: "Vehicular Technology Society",
    description: "Connecting the world through vehicular technology.",
    link:        "vehicular-technology-society",
  },
];

export default function SocietyCards() {
  return (
    <div className="society-grid">
      {SOCIETIES.map((society) => (
        <Cards key={society.link} {...society} />
      ))}
    </div>
  );
}
