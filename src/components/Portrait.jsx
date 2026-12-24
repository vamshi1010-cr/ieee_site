import { useState } from "react";
import { FaLinkedin } from "react-icons/fa";

const initials = (name) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

export default function Portrait({ person, className = "", ...rest }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className={`portrait ${className}`} {...rest}>
      {failed ? (
        <div className="portrait__initials" aria-hidden="true">
          {initials(person.name)}
        </div>
      ) : (
        <img
          src={person.image}
          alt={person.name}
          width="400"
          height="400"
          draggable="false"
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
      <figcaption>
        <b>{person.name}</b>
        <span>{person.role}</span>
        {person.linkedin && (
          <a
            href={person.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${person.name} on LinkedIn`}
          >
            <FaLinkedin aria-hidden="true" /> LinkedIn
          </a>
        )}
      </figcaption>
    </figure>
  );
}
