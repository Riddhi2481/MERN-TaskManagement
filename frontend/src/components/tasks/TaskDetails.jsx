
import { useEffect, useState } from "react";

import TeamMembers from "../team/TeamMembers";
import FileUpload from "../attachments/FileUpload";
import CommentList from "../comments/CommentList";

import "./TaskDetails.css";

const TaskDetails = ({ task, onClose }) => {
  const [attachments, setAttachments] = useState(
    task?.attachments || []
  );

  useEffect(() => {
    setAttachments(task?.attachments || []);
  }, [task]);

  if (!task) return null;

  const handleAttachmentUpload = (newAttachment) => {
    setAttachments((prev) => [...prev, newAttachment]);
  };

  const handleAttachmentRemove = (attachmentId) => {
    setAttachments((prev) =>
      prev.filter(
        (attachment) =>
          attachment._id !== attachmentId
      )
    );
  };

  return (
    <div className="task-details-overlay">

      <div className="task-details">

        <div className="task-details-header">
          <h2>Task Details</h2>

          <button onClick={onClose} type="button">
            Close
          </button>
        </div>

        <div className="task-basic-info">

          <h3>{task.title}</h3>

          <p>
            {task.description || "No description available"}
          </p>

          <hr />

          <p>
            <strong>Status:</strong> {task.status}
          </p>

          <p>
            <strong>Priority:</strong> {task.priority || "Not set"}
          </p>

          <p>
            <strong>Project:</strong>{" "}
            {task.project?.name || "Not assigned"}
          </p>

          <p>
            <strong>Assigned To:</strong>{" "}
            {task.assignedTo?.name || "Not assigned"}
          </p>

        </div>

        <hr />

        {/* TEAM MEMBERS */}
        <TeamMembers task={task} />

        {/* FILE ATTACHMENTS */}
        <FileUpload
          taskId={task._id}
          task={task}
          attachments={attachments}
          onUpload={handleAttachmentUpload}
          onRemove={handleAttachmentRemove}
        />

        {/* COMMENTS */}
        <CommentList taskId={task._id} />

      </div>

    </div>
  );
};

export default TaskDetails;
