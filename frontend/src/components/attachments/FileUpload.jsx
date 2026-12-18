
import { useState } from "react";
import api from "../../services/api";
import "./FileUpload.css";

const FileUpload = ({ taskId, attachments = [], onUpload }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) return;

    if (!allowedTypes.includes(selectedFile.type)) {
      alert("Only JPG, PNG, PDF, DOC and DOCX files are allowed.");
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      alert("File size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file first.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("file", file);

      const response = await api.post(
        `/tasks/${taskId}/attachments`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (onUpload) {
        onUpload(response.data.attachment);
      }

      setFile(null);

      const input = document.getElementById("task-file-input");
      if (input) input.value = "";

      alert("File uploaded successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message || "File upload failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="file-upload-section">
      <h3>Attachments</h3>

      <div className="upload-box">
        <input
          id="task-file-input"
          type="file"
          accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
          onChange={handleFileChange}
        />

        <p>Maximum file size: 5 MB</p>

        {file && (
          <p className="selected-file">
            Selected: {file.name}
          </p>
        )}

        <button
          type="button"
          onClick={handleUpload}
          disabled={!file || loading}
        >
          {loading ? "Uploading..." : "Upload File"}
        </button>
      </div>

      <div className="attachment-list">
        {attachments.length === 0 ? (
          <p>No attachments uploaded yet.</p>
        ) : (
          attachments.map((attachment) => (
            <div
              className="attachment-item"
              key={attachment._id || attachment.publicId}
            >
              <div>
                <span>📎</span>
                <span>{attachment.fileName}</span>
              </div>

              <a
                href={attachment.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                View
              </a>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default FileUpload;
