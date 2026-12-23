import React, { useEffect, useRef, useState } from "react";
import { FaLinkedin } from "react-icons/fa";
import "./TeamCarousel.css";

/* ============================================================
   Senior Executive Board — 2026-27
   To add a photo: set `image` to the filename in public/images/core-team/
   To add LinkedIn: set `linkedin` to the profile URL
   ============================================================ */
const EXECUTIVE = [
  { name: "Prabhugari Sri Kruthi", role: "Chair", image: "2026/chair.webp" },
  { name: "Megha Annavarapu", role: "Vice Chair", image: "2026/vice-chair.webp" },
  { name: "Bathula Vaishnavi Reddy", role: "General Secretary", image: "2026/gen-sec.webp" },
  { name: "Mahidhar", role: "Joint Secretary", image: "2026/joint-sec.webp" },
  { name: "Jaidev M", role: "Treasurer", image: "2026/treasurer.webp" },
  { name: "K Vamshi Chandra Reddy", role: "Technical Head", image: "2026/tech-head.webp", linkedin: "https://linkedin.com/in/vamshi-kohir" },
  { name: "Vainavi Venkat", role: "Technical Co-Head", image: "2026/tech-cohead.webp" },
  { name: "Srinivesh Reddy", role: "Design Head", image: "2026/design-head.webp" },
  { name: "Naralasetty Rohini", role: "PR Head", image: "2026/pr-head.webp" },
  { name: "Gopthri Yellapragada", role: "PR Co-Head", image: "2026/pr-cohead.webp" },
  { name: "Vittalreddygari Thanishta Reddy", role: "Documentation Head", image: "2026/doc-head.webp" },
  { name: "Nareddy Rithisha", role: "Documentation Co-Head", image: "2026/doc-cohead.webp" },
  { name: "S. Santhoosh Maadhur", role: "Social Media Head", image: "2026/sm-head.webp" },
  { name: "Yashwanth", role: "Social Media Co-Head", image: "2026/sm-cohead.webp" },
];

const ADVISORS = [
  { name: "Hamsini Yerragudi Venkata", role: "Senior Advisor Chair", image: "2026/adv-hamsini.webp" },
  { name: "Vishal Badri", role: "Senior Advisor Vice Chair", image: "2026/adv-vishal.webp" },
  { name: "Tanvi Bejadi", role: "Senior Advisor Vice Chair", image: "2026/adv-tanvi.webp" },
];


function MemberCard({ member, index, visible }) {
  return (
    <div
      className={`team-card ${visible ? "team-card--visible" : ""}`}
      style={{ transitionDelay: `${(index % 6) * 0.07}s` }}
    >
      <div className="team-card__img-wrap">
        <img
          src={`images/${member.image}`}
          alt={member.name}
          className="team-card__img"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = "none";
            e.currentTarget.nextSibling.style.display = "flex";
          }}
        />
        <div className="team-card__fallback" style={{ display: "none" }}>
          <span className="team-card__initials">
            {member.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
          </span>
        </div>
      </div>
      <div className="team-card__body">
        <p className="team-card__name">{member.name}</p>
        <span className="team-card__role">{member.role}</span>

        {member.linkedin && (
          <a
            href={member.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="team-card__linkedin"
            aria-label={`${member.name} on LinkedIn`}
            onClick={(e) => e.stopPropagation()}
          >
            <FaLinkedin size={14} />
            LinkedIn
          </a>
        )}
      </div>
    </div>
  );
}

export default function TeamCarousel() {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (el) observer.observe(el);
    return () => { if (el) observer.unobserve(el); };
  }, []);

  return (
    <div className="team-section" ref={sectionRef}>
      <div className="team-group">
        <div className="team-group__header">
          <span className="team-group__label">Executive Board · 2026–27</span>
          <div className="team-group__line" aria-hidden="true" />
        </div>
        <div className="team-grid team-grid--executive">
          {EXECUTIVE.map((member, i) => (
            <MemberCard key={i} member={member} index={i} visible={visible} />
          ))}
        </div>
      </div>
      <div className="team-group">
        <div className="team-group__header">
          <span className="team-group__label">Senior Advisors</span>
          <div className="team-group__line" aria-hidden="true" />
        </div>
        <div className="team-grid team-grid--executive">
          {ADVISORS.map((member, i) => (
            <MemberCard key={i} member={member} index={i} visible={visible} />
          ))}
        </div>
      </div>
    </div>
  );
}
