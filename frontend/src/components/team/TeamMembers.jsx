
import MemberCard from "./MemberCard";
import "./Team.css";

const TeamMembers = ({ task }) => {
  if (!task) return null;

  const creator = task.createdBy;
  const assignedUser = task.assignedTo;

  const sameUser =
    creator?._id &&
    assignedUser?._id &&
    creator._id.toString() === assignedUser._id.toString();

  return (
    <section className="team-section">
      <div className="team-heading">
        <h3>Team Members</h3>
        <span>
          {sameUser ? 1 : Number(!!creator) + Number(!!assignedUser)}
          {" "}Members
        </span>
      </div>

      <div className="team-list">
        {creator && (
          <MemberCard
            member={creator}
            role="Task Creator"
          />
        )}

        {assignedUser && !sameUser && (
          <MemberCard
            member={assignedUser}
            role="Assigned Member"
          />
        )}

        {!creator && !assignedUser && (
          <p>No team members available.</p>
        )}
      </div>
    </section>
  );
};

export default TeamMembers;
