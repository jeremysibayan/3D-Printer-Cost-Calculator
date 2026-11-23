import { useAuth } from "../context/AuthContext";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
	const { user, role, logout } = useAuth();

	return (
		<div className="min-h-screen bg-gray-100 p-8">
			<div className="mx-auto max-w-3xl rounded-xl bg-white p-8 shadow">
				<h1 className="text-3xl font-bold">Welcome to PrintCost!</h1>

				<p className="mt-4">You are successfully logged in.</p>

				<p className="mt-2">Account Type: {role || "Loading..."}</p>

				{user && <p className="mt-2">Username: {user.username}</p>}

				<Button className="mt-6" onClick={logout}>
					Logout
				</Button>
			</div>
		</div>
	);
}
