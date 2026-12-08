import api from "../../api/api";
import axios from "axios";

const client = axios.create.mock.results[0].value;
jest.mock("axios", () => ({
  create: jest.fn(() => {
    const instance = jest.fn();
    instance.interceptors = { request: { use: jest.fn() }, response: { use: jest.fn() } };
    return instance;
  }),
  post: jest.fn(),
}));

describe("remaining API helper coverage", () => {
  test("creates the axios client with interceptors", () => {
    expect(axios.create).toHaveBeenCalled();
    const client = axios.create.mock.results[0].value;
    expect(client.interceptors.request.use).toHaveBeenCalled();
    expect(client.interceptors.response.use).toHaveBeenCalled();
  });

  test("adds a token to an authorized request", () => {
    const handler = client.interceptors.request.use.mock.calls[0][0];
    window.localStorage.setItem("token", "token-123");
    const config = { headers: { Authorization: "old" } };
    expect(handler(config).headers.Authorization).toBe("Bearer token-123");
  });

  test("rejects unauthorized requests without a refresh token", async () => {
    const handler = client.interceptors.response.use.mock.calls[0][1];
    const error = { response: { status: 401 }, config: { url: "/api/test" } };
    await expect(handler(error)).rejects.toBe(error);
  });

  test("refreshes and retries an unauthorized request", async () => {
    const handler = client.interceptors.response.use.mock.calls[0][1];
    const request = { url: "/api/test", headers: {} };
    client.mockResolvedValue({ data: "retried" });
    axios.post.mockResolvedValue({ data: { access_token: "new-token", refresh_token: "new-refresh" } });
    window.localStorage.setItem("refresh_token", "old-refresh");
    const result = await handler({ response: { status: 401 }, config: request });
    expect(axios.post).toHaveBeenCalledWith("http://127.0.0.1:8000/api/auth/refresh", { refresh_token: "old-refresh" });
    expect(window.localStorage.getItem("token")).toBe("new-token");
    expect(client).toHaveBeenCalledWith(request);
    expect(result).toEqual({ data: "retried" });
  });
});
