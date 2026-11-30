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

				{/* Branding */}
				<Link
					to="/"
					className="text-lg font-bold tracking-tight sm:text-xl"
					onClick={closeMenu}
				>
					PrintCost3D
				</Link>

				{/* Desktop Navigation */}
				<div className="hidden items-center gap-6 md:flex">
					<Link to="/" className="text-sm font-medium hover:text-gray-500">
						Home
					</Link>

					<Link to="/calculator" className="text-sm font-medium hover:text-gray-500">
						Calculator
					</Link>

					{user ? (
						<>
							<Link to="/dashboard" className="text-sm font-medium hover:text-gray-500">
								Dashboard
							</Link>

							<button
								onClick={handleLogout}
								className="text-sm font-medium hover:text-gray-500"
							>
								Logout
							</button>
						</>
					) : (
						<Link to="/login" className="text-sm font-medium hover:text-gray-500">
							Login
						</Link>
					)}
				</div>

				{/* Mobile Menu Button */}
				<button
					type="button"
					className="rounded-md p-2 hover:bg-gray-100 md:hidden"
					onClick={() => setMenuOpen(!menuOpen)}
					aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
					aria-expanded={menuOpen}
					aria-controls="mobile-navigation"
				>
					{menuOpen ? (
						<X className="h-6 w-6" />
					) : (
						<Menu className="h-6 w-6" />
					)}
				</button>
			</div>

			{/* Mobile Navigation */}
			{menuOpen && (
				<div
					id="mobile-navigation"
					className="flex flex-col gap-4 border-t px-4 py-4 md:hidden sm:px-6"
				>
					<Link to="/" onClick={closeMenu}>
						Home
					</Link>

					<Link to="/calculator" onClick={closeMenu}>
						Calculator
					</Link>

					{user ? (
						<>
							<Link to="/dashboard" onClick={closeMenu}>
								Dashboard
							</Link>

							<button
								onClick={handleLogout}
								className="text-left"
							>
								Logout
							</button>
						</>
					) : (
						<Link to="/login" onClick={closeMenu}>
							Login
						</Link>
					)}
				</div>
			)}
		</nav>
	);
}
