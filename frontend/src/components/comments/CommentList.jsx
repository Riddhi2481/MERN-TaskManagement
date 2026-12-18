
import { useEffect, useState } from "react";
import {
  getComments,
  deleteComment,
} from "../../services/commentService";

import CommentForm from "./CommentForm";
import "./Comment.css";

const CommentList = ({ taskId }) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  const currentUser = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const fetchComments = async () => {
    try {
      setLoading(true);

      const response = await getComments(taskId);
      setComments(response.comments || []);
    } catch (error) {
      console.error("Failed to fetch comments:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (taskId) {
      fetchComments();
    }
  }, [taskId]);

  const handleCommentAdded = (newComment) => {
    setComments((prev) => [newComment, ...prev]);
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm("Delete this comment?")) return;

    try {
      await deleteComment(commentId);

      setComments((prev) =>
        prev.filter((comment) => comment._id !== commentId)
      );
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Failed to delete comment"
      );
    }
  };

  return (
    <div className="comment-section">
      <h3>Comments ({comments.length})</h3>

      <CommentForm
        taskId={taskId}
        onCommentAdded={handleCommentAdded}
      />

      {loading ? (
        <p>Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="empty-comments">
          No comments yet. Start a conversation!
        </p>
      ) : (
        <div className="comment-list">
          {comments.map((comment) => {
            const userId =
              comment.user?._id?.toString();

            const isOwner =
              userId === currentUser._id?.toString();

            const isAdmin = currentUser.role === "admin";

            return (
              <div className="comment-card" key={comment._id}>
                <div className="comment-header">
                  <div>
                    <strong>
                      {comment.user?.name || "Unknown User"}
                    </strong>

                    <small>
                      {new Date(comment.createdAt).toLocaleString()}
                    </small>
                  </div>

                  {(isOwner || isAdmin) && (
                    <button
                      className="delete-comment"
                      onClick={() => handleDelete(comment._id)}
                    >
                      Delete
                    </button>
                  )}
                </div>

                <p>{comment.content}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CommentList;
