
import "./Team.css";

const MemberCard = ({ member, role }) => {
  if (!member) return null;

  const name = member.name || "Unknown User";

  return (
    <div className="member-card">
      <div className="member-avatar">
        {name.charAt(0).toUpperCase()}
      </div>

      <div className="member-info">
        <h4>{name}</h4>
        <p>{member.email || "No email available"}</p>
        <span className="member-role">{role}</span>
      </div>
    </div>
  );
};

export default MemberCard;
