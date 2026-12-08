import api from "../../api/api";

describe("configured API interceptors", () => {
  beforeEach(() => window.localStorage.clear());

  test("adds the stored token to an authorized request", () => {
    window.localStorage.setItem("token", "abc");
    const requestInterceptor = api.interceptors.request.handlers[0].fulfilled;
    const config = { headers: { Authorization: "existing" } };
    expect(requestInterceptor(config).headers.Authorization).toBe("Bearer abc");
  });

  test("leaves requests unchanged without a token", () => {
    const requestInterceptor = api.interceptors.request.handlers[0].fulfilled;
    const config = { headers: {} };
    expect(requestInterceptor(config)).toBe(config);
  });

  test("rejects a non-refresh error without retrying", async () => {
    const responseInterceptor = api.interceptors.response.handlers[0].rejected;
    const error = { response: { status: 500 }, config: { url: "/api/test" } };
    await expect(responseInterceptor(error)).rejects.toBe(error);
  });
});
