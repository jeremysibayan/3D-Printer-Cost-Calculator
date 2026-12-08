import { getAuthHeaders } from "../../api/authHeaders";

describe("getAuthHeaders", () => {
  beforeEach(() => window.localStorage.clear());

  test("returns an authorization header when a token exists", () => {
    window.localStorage.setItem("token", "abc123");
    expect(getAuthHeaders()).toEqual({ Authorization: "Bearer abc123" });
  });

  test("returns empty headers without a token", () => {
    expect(getAuthHeaders()).toEqual({});
  });
});
