import React from "react";
import SocietyPage from "./SocietyPage";

const leadership = [
  { name: "Hamsini Yerragudi Venkata", position: "Chair", image: "/images/2026/wie-chair.webp" },
  { name: "Cheemala Siva Varshitha Reddy", position: "Vice Chair", image: "/images/2026/wie-vc.webp" },
];

const juniorEB = [
  { name: "Ritika Panigrahi" },
  { name: "B Parnikaa" },
  { name: "M. Charanya Reddy" },
  { name: "Shreya Rani" },
  { name: "Javvadi Shiny" },
  { name: "Snevida Cheekati" },
  { name: "Maddikatla Harshitha" },
  { name: "M Devarshini" },
  { name: "K. Raj" },
  { name: "Mukesh" },
  { name: "K Maharshitha" },
  { name: "Md Parvez" },
];

export default function WomenEngineeringSociety() {
  return (
    <SocietyPage
      name="Women in Engineering Society"
      abbr="WIE"
      description="The CBIT IEEE Women in Engineering (WIE) branch, a vibrant extension of the global IEEE WIE initiative, empowers you to excel in engineering and technology. Here, you'll find a network of supportive peers and industry professionals, ready to connect and collaborate. Gain access to valuable resources and participate in workshops, conferences, and professional development events designed to hone your skills and propel you towards your career goals. Benefit from insightful mentorship opportunities, fostering your leadership potential. Don't just excel yourself, but become a role model! Participate in WIE's outreach programs, inspiring young girls to pursue STEM careers and contributing to a more diverse and inclusive engineering landscape for the future."
      eventsBy="Women in Engineering Society"
      leadership={leadership}
      juniorEB={juniorEB}
    />
  );
}
