
import { useState } from "react";
import { addComment } from "../../services/commentService";
import "./Comment.css";

const CommentForm = ({ taskId, onCommentAdded }) => {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim()) return;

    try {
      setLoading(true);

      const response = await addComment(taskId, {
        content: content.trim(),
      });

      onCommentAdded(response.comment);
      setContent("");
    } catch (error) {
      console.error("Comment error:", error);
      alert(error.response?.data?.message || "Failed to add comment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      <textarea
        placeholder="Write a comment..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        maxLength={2000}
        required
      />

      <button type="submit" disabled={loading || !content.trim()}>
        {loading ? "Posting..." : "Post Comment"}
      </button>
    </form>
  );
};

export default CommentForm;
