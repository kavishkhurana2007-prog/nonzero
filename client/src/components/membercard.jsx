
import { useState } from "react";
import { achievements } from "../data/achievements.js";
import { api } from "../services/api.js";

export default function MemberCard({ member }) {
  const name = member.name || "Member";
  const memberAchievements = achievements[name] || [];
  const linkedinUrl = member.linkedinUrl;

  const photoName = name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");

  const [photoFailed, setPhotoFailed] = useState(false);

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <article className="member-card">
      <div className="member-card-top">
        <span className="member-index">
        {member.year
        ?`${2027 + (4 - Number(member.year))} Batch`
        : "—"}
        </span>
        <span className="status-dot" />
      </div>

      <div className="member-photo-wrap">
        {!photoFailed ? (
          <img
            className="member-photo"
            src={`/members/${photoName}.png`}
            alt={`${name} profile`}
            loading="lazy"
            onError={() => setPhotoFailed(true)}
          />
        ) : (
          <div className="member-photo-fallback" aria-label={name}>
            {initials}
          </div>
        )}
      </div>

      <h3>{name}</h3>
      <p className="member-role">{member.role || "Member"}</p>

      {memberAchievements.length > 0 && (
        <div className="achievement-list">
          <p className="eyebrow">ACHIEVEMENTS</p>
          {memberAchievements.map((achievement) => (
            <div className="achievement" key={achievement}>
              <span className="achievement-symbol">↗</span>
              <span>{achievement}</span>
            </div>
          ))}
        </div>
      )}

      {linkedinUrl && (
        <a
          className="linkedin-link"
          href={linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
          api.trackEvent("linkedin_click", window.location.pathname).catch(() => {});
        }}
        >
          LinkedIn <span>↗</span>
        </a>
      )}
    </article>
  );
}
