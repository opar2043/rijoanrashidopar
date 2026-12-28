import api from "./api";

export type USER = {
  _id?: string;
  id?: string;
  name?: string;
  email: string;
  photo?: string;
  role?: string;
};

const getAllUsers = async (): Promise<USER[]> => {
  const response = await api.get(`/users`);
  return response.data;
};

/**
 * The signed-in user's record (with role). Uses /users/me on the new server and
 * falls back to /users/:email, which the currently deployed server provides.
 */
const getMe = async (email?: string | null): Promise<USER | null> => {
  try {
    const response = await api.get(`/users/me`);
    if (response.data?.role) return response.data;
  } catch {
    // Older server: no /users/me route. Fall through to the email lookup.
  }
  if (!email) return null;
  const response = await api.get(`/users/${encodeURIComponent(email)}`);
  return response.data ?? null;
};

const updateUserRole = async (id: string, role: string) => {
  const response = await api.patch(`/users/${id}`, { role });
  return response.data;
};

const deleteUser = async (id: string) => {
  const response = await api.delete(`/users/${id}`);
  return response.data;
};

export const userApi = {
  getAllUsers,
  getMe,
  updateUserRole,
  deleteUser,
};
