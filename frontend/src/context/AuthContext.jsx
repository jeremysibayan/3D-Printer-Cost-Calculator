import {
	createContext,
	useContext,
	useState,
	useEffect,
} from "react";

import api from "../api/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
	const [token, setToken] = useState(
		() => localStorage.getItem("token")
	);

	const [user, setUser] = useState(null);
	const [role, setRole] = useState(
		() => localStorage.getItem("role")
	);

	const [loading, setLoading] = useState(true);

	// Restore the logged-in user when the application loads.
	useEffect(() => {
		const restoreUser = async () => {
			if (!token) {
				setLoading(false);
				return;
			}

			try {
				const response = await api.get("/api/users/me");
				setUser(response.data);
				setRole(response.data.role);
			} catch (error) {
				localStorage.removeItem("token");
				localStorage.removeItem("role");
				setToken(null);
				setRole(null);
				setUser(null);
			} finally {
				setLoading(false);
			}
		};

		restoreUser();
	}, [token]);

	// Login function.
	const login = async (identifier, password) => {
		const credentials = identifier.includes("@")
			? { email: identifier, password }
			: { username: identifier, password };

		const response = await api.post(
			"/api/auth/login",
			credentials
		);

		const accessToken =
			response.data.access_token || response.data.token;

		if (!accessToken) {
			throw new Error("The server did not return an access token.");
		}

		const userRole = response.data.role;

		localStorage.setItem("token", accessToken);

		if (userRole) {
			localStorage.setItem("role", userRole);
		}

		setToken(accessToken);
		setRole(userRole || null);

		return response.data;
	};

	// Registration function.
	const register = async (userData) => {
		const response = await api.post(
			"/api/users",
			userData
		);

		return response.data;
	};

	// Logout function.
	const logout = () => {
		localStorage.removeItem("token");
		localStorage.removeItem("role");

		setToken(null);
		setRole(null);
		setUser(null);
	};

	return (
		<AuthContext.Provider
			value={{
				token,
				user,
				role,
				loading,
				login,
				register,
				logout,
				isAuthenticated: !!token,
			}}
		>
			{children}
		</AuthContext.Provider>
	);
}

export function useAuth() {
	return useContext(AuthContext);
}
