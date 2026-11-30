import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Menu, X } from "lucide-react";

export default function Navbar() {
	const [menuOpen, setMenuOpen] = useState(false);
	const { user, logout } = useAuth();

	const closeMenu = () => setMenuOpen(false);

	const handleLogout = () => {
		closeMenu();
		logout();
	};

	return (
		<nav className="w-full border-b bg-white shadow-sm">
			<div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
				<Link to="/" className="text-xl font-bold" onClick={closeMenu}>
					PrintCost3D
				</Link>

				<div className="hidden items-center gap-6 md:flex">
					{user && (
						<>
							<Link to="/dashboard">Dashboard</Link>
							<button onClick={handleLogout}>Logout</button>
						</>
					)}
				</div>

				<button
					type="button"
					className="rounded-md p-2 hover:bg-gray-100 md:hidden"
					onClick={() => setMenuOpen(!menuOpen)}
					aria-label="Toggle navigation menu"
				>
					{menuOpen ? <X /> : <Menu />}
				</button>
			</div>

			{menuOpen && (
				<div className="flex flex-col gap-4 border-t px-4 py-4 md:hidden">
					{user && (
						<>
							<Link to="/dashboard" onClick={closeMenu}>
								Dashboard
							</Link>
							<button onClick={handleLogout} className="text-left">
								Logout
							</button>
						</>
					)}
				</div>
			)}
		</nav>
	);
}
