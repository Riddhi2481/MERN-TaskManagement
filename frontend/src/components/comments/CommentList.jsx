
import { useEffect, useState } from "react";
import {
  getComments,
  updateComment,
  deleteComment,
} from "../../services/commentService";
import { useAuth } from "../../context/AuthContext";

import CommentForm from "./CommentForm";
import "./Comment.css";

const CommentList = ({ taskId }) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [saving, setSaving] = useState(false);
  const { user: currentUser } = useAuth();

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

  const handleEdit = (comment) => {
    setEditingId(comment._id);
    setEditContent(comment.content);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent("");
  };

  const handleUpdate = async (commentId) => {
    if (!editContent.trim()) return;

    try {
      setSaving(true);

      const response = await updateComment(commentId, {
        content: editContent.trim(),
      });

      setComments((prev) =>
        prev.map((comment) =>
          comment._id === commentId
            ? response.comment
            : comment
        )
      );

      handleCancelEdit();
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Failed to update comment"
      );
    } finally {
      setSaving(false);
    }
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
              userId ===
              (currentUser?.id || currentUser?._id)?.toString();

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
                    <div className="comment-actions">
                      <button
                        type="button"
                        onClick={() => handleEdit(comment)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-comment"
                        onClick={() => handleDelete(comment._id)}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>

                {editingId === comment._id ? (
                  <div className="comment-edit-form">
                    <textarea
                      value={editContent}
                      onChange={(event) =>
                        setEditContent(event.target.value)
                      }
                      maxLength={2000}
                    />

                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdate(comment._id)
                        }
                        disabled={
                          saving ||
                          !editContent.trim()
                        }
                      >
                        {saving ? "Saving..." : "Save"}
                      </button>

                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        disabled={saving}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p>{comment.content}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CommentList;
