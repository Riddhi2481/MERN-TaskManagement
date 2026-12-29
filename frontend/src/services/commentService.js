
import api from "./api";

export const addComment = async (taskId, data) => {
  const response = await api.post(
    `/tasks/${taskId}/comments`,
    data
  );

  return response.data;
};

export const getComments = async (taskId) => {
  const response = await api.get(
    `/tasks/${taskId}/comments`
  );

  return response.data;
};

export const updateComment = async (commentId, data) => {
  const response = await api.put(
    `/comments/${commentId}`,
    data
  );

  return response.data;
};

export const deleteComment = async (commentId) => {
  const response = await api.delete(
    `/comments/${commentId}`
  );

  return response.data;
};
