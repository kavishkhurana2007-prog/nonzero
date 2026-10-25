
import { useEffect, useState } from "react";
import MemberCard from "../components/membercard.jsx";
import { api } from "../services/api.js";

export default function Members() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api.getMembers()
      .then((data) => {
        if (!active) return;
        setMembers(Array.isArray(data.members) ? data.members : []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="page-main section-wrap">
      <section className="page-intro">
        <p className="eyebrow">THE PEOPLE BEHIND THE PROBLEMS</p>
        <h1>Meet the <span className="green">zeroes.</span></h1>
        <p>
          Different approaches. Shared ambition. A community that
          gets stronger with every problem solved.
        </p>
      </section>

      {loading && <p className="state-message">Loading members...</p>}

      {!loading && error && (
        <div className="error-box">
          <p>Couldn't load members: {error}</p>
          <p>Check that the backend is running on port 5001.</p>
        </div>
      )}

      {!loading && !error && members.length === 0 && (
        <p className="state-message">No active members to display yet.</p>
      )}

      {!loading && !error && members.length > 0 && (
        <section className="members-grid">
          {members.map((member) => (
            <MemberCard
              key={member._id || member.id || member.email}
              member={member}
            />
          ))}
        </section>
      )}
    </main>
  );
}
