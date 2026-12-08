import { createNewUser, getCurrentUserInfo, loginUser, refreshAccessToken, updateCurrentUserInfo } from "../../api/userApi";
import api from "../../api/api";
import { getAuthHeaders } from "../../api/authHeaders";

jest.mock("../../api/api", () => ({ get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() }));
jest.mock("../../api/authHeaders", () => ({ getAuthHeaders: jest.fn(() => ({ Authorization: "Bearer test" })) }));

describe("user API functions", () => {
  beforeEach(() => jest.clearAllMocks());
  test("calls registration and login endpoints", async () => {
    api.post.mockResolvedValue({ data: { access_token: "token" } });
    await createNewUser({ username: "c" });
    await loginUser({ username_or_email: "c", password: "p" });
    await refreshAccessToken("refresh");
    expect(api.post).toHaveBeenNthCalledWith(1, "/api/users", { username: "c" });
    expect(api.post).toHaveBeenNthCalledWith(2, "/api/auth/login", { username_or_email: "c", password: "p" });
    expect(api.post).toHaveBeenNthCalledWith(3, "/api/auth/refresh", { refresh_token: "refresh" });
  });
  test("uses authorization headers for user data", async () => {
    api.get.mockResolvedValue({ data: { id: 1 } });
    api.put.mockResolvedValue({ data: { id: 1, username: "updated" } });
    await getCurrentUserInfo();
    await updateCurrentUserInfo(1, { username: "updated" });
    expect(getAuthHeaders).toHaveBeenCalled();
    expect(api.get).toHaveBeenCalledWith("/api/users/me", { headers: { Authorization: "Bearer test" } });
    expect(api.put).toHaveBeenCalledWith("/api/users/1", { username: "updated" }, { headers: { Authorization: "Bearer test" } });
  });
});
