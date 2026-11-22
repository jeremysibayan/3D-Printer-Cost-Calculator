import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	CardDescription,
} from "@/components/ui/card";

export default function Register() {
	const { register } = useAuth();
	const navigate = useNavigate();

	const [form, setForm] = useState({
		username: "",
		email: "",
		password: "",
		role: "client",
		business_name: "",
		biography: "",
	});

	const [error, setError] = useState("");
	const [submitting, setSubmitting] = useState(false);

	const handleChange = (e) => {
		setForm({
			...form,
			[e.target.name]: e.target.value,
		});
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");
		setSubmitting(true);

		try {
			await register(form);

			alert("Account created successfully!");
			navigate("/login");
		} catch (err) {
			setError(
				err.response?.data?.detail ||
				"Registration failed. Please try again."
			);
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<div className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
			<Card className="w-full max-w-lg">
				<CardHeader className="text-center">
					<CardTitle className="text-3xl font-bold">
						Create Account
					</CardTitle>

					<CardDescription>
						Join the PrintCost community
					</CardDescription>
				</CardHeader>

				<CardContent>
					<form onSubmit={handleSubmit} className="space-y-4">
						<div className="space-y-2">
							<Label>Username</Label>
							<Input
								name="username"
								value={form.username}
								onChange={handleChange}
								required
							/>
						</div>

						<div className="space-y-2">
							<Label>Email</Label>
							<Input
								type="email"
								name="email"
								value={form.email}
								onChange={handleChange}
								required
							/>
						</div>

						<div className="space-y-2">
							<Label>Password</Label>
							<Input
								type="password"
								name="password"
								value={form.password}
								onChange={handleChange}
								minLength={8}
								required
							/>
						</div>

						<div className="space-y-2">
							<Label>Account Type</Label>
							<select
								name="role"
								value={form.role}
								onChange={handleChange}
								className="w-full rounded-md border bg-background p-2 text-sm"
							>
								<option value="client">Client</option>
								<option value="vendor">Vendor</option>
							</select>
						</div>

						{form.role === "vendor" && (
							<div className="space-y-2">
								<Label>Business Name</Label>
								<Input
									name="business_name"
									value={form.business_name}
									onChange={handleChange}
								/>
							</div>
						)}

						<div className="space-y-2">
							<Label>Biography (Optional)</Label>
							<textarea
								name="biography"
								value={form.biography}
								onChange={handleChange}
								className="w-full rounded-md border bg-background p-2 text-sm"
								rows={3}
							/>
						</div>

						{error && <p className="text-sm text-red-600">{error}</p>}

						<Button
							type="submit"
							className="w-full"
							disabled={submitting}
						>
							{submitting ? "Creating Account..." : "Register"}
						</Button>
					</form>

					<p className="mt-5 text-center text-sm">
						Already have an account?{" "}
						<Link to="/login" className="font-semibold text-blue-600">
							Login here
						</Link>
					</p>
				</CardContent>
			</Card>
		</div>
	);
}
