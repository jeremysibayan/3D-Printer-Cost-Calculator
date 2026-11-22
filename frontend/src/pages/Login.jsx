import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

export default function Login() {
	const { login } = useAuth();
	const navigate = useNavigate();

	const [identifier, setIdentifier] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [submitting, setSubmitting] = useState(false);

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");
		setSubmitting(true);

		try {
			await login(identifier, password);
			navigate("/dashboard");
		} catch (err) {
			setError(
				err.response?.data?.detail ||
				err.message ||
				"Login failed. Please try again."
			);
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<div className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
			<Card className="w-full max-w-md">
				<CardHeader className="text-center">
					<CardTitle className="text-3xl font-bold">PrintCost</CardTitle>
					<CardDescription>Sign in to your account</CardDescription>
				</CardHeader>

				<CardContent>
					<form onSubmit={handleSubmit} className="space-y-5">
						<div className="space-y-2">
							<Label>Username or Email</Label>
							<Input
								type="text"
								placeholder="Enter username or email"
								value={identifier}
								onChange={(e) => setIdentifier(e.target.value)}
								required
							/>
						</div>

						<div className="space-y-2">
							<Label>Password</Label>
							<Input
								type="password"
								placeholder="Enter password"
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								required
							/>
						</div>

						{error && <p className="text-sm text-red-600">{error}</p>}

						<Button type="submit" className="w-full" disabled={submitting}>
							{submitting ? "Signing in..." : "Login"}
						</Button>
					</form>

					<p className="mt-5 text-center text-sm">
						Don&apos;t have an account?{" "}
						<Link to="/register" className="font-semibold text-blue-600">
							Register here
						</Link>
					</p>
				</CardContent>
			</Card>
		</div>
	);
}
