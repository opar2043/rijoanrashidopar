// Runs in the browser so the admin's Firebase token is attached (see service/api.ts).
// Server actions can't send that token, so these are plain client helpers.
import { userApi } from "@/service/user";
import { apiErrorMessage } from "@/service/api";

export const updateUserRoleAction = async (id: string, role: string) => {
  try {
    const res = await userApi.updateUserRole(id, role);
    return { success: true, data: res };
  } catch (error) {
    console.error("Update user role failed:", error);
    return { success: false, error: apiErrorMessage(error, "Failed to update role") };
  }
};

export const deleteUserAction = async (id: string) => {
  try {
    const res = await userApi.deleteUser(id);
    return { success: true, data: res };
  } catch (error) {
    console.error("Delete user failed:", error);
    return { success: false, error: apiErrorMessage(error, "Failed to delete user") };
  }
};
