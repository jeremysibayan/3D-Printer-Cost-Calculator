
import { useAuth } from "../context/AuthContext";
import { Button } from "@/components/ui/button";
import { LogOut, Printer, Calculator, User } from "lucide-react";

export default function Dashboard() {
    const { user, role, logout } = useAuth();

    return (
        <div className="min-h-screen bg-gray-100 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">

            {/* Main Dashboard Container */}
            <div className="mx-auto w-full max-w-7xl">

                {/* Header */}
                <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                            PrintCost3D
                        </h1>

                        <p className="mt-1 text-sm text-gray-600 sm:text-base">
                            Your 3D printing workspace
                        </p>
                    </div>

                    <Button
                        variant="outline"
                        className="w-full sm:w-auto"
                        onClick={logout}
                    >
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                    </Button>
                </header>

                {/* Welcome Section */}
                <section className="mb-8 rounded-xl bg-white p-5 shadow-sm sm:p-8">
                    <h2 className="text-xl font-semibold sm:text-2xl">
                        Welcome, {user?.username || "User"}!
                    </h2>

                    <p className="mt-2 text-sm text-gray-600 sm:text-base">
                        You are successfully logged in to PrintCost3D.
                    </p>
                </section>

                {/* Dashboard Cards */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                    {/* Account Card */}
                    <div className="rounded-xl bg-white p-6 shadow-sm">
                        <User className="mb-4 h-8 w-8 text-gray-700" />

                        <h3 className="text-lg font-semibold">
                            Account Information
                        </h3>

                        <p className="mt-2 text-sm text-gray-600">
                            Username: {user?.username || "Loading..."}
                        </p>

                        <p className="mt-1 text-sm text-gray-600">
                            Account Type: {role || "Loading..."}
                        </p>
                    </div>

                    {/* Printer Card */}
                    <div className="rounded-xl bg-white p-6 shadow-sm">
                        <Printer className="mb-4 h-8 w-8 text-gray-700" />

                        <h3 className="text-lg font-semibold">
                            My Printers
                        </h3>

                        <p className="mt-2 text-sm text-gray-600">
                            Manage your 3D printers.
                        </p>
                    </div>

                    {/* Calculator Card */}
                    <div className="rounded-xl bg-white p-6 shadow-sm">
                        <Calculator className="mb-4 h-8 w-8 text-gray-700" />

                        <h3 className="text-lg font-semibold">
                            Cost Calculator
                        </h3>

                        <p className="mt-2 text-sm text-gray-600">
                            Calculate the cost of your 3D prints.
                        </p>
                    </div>

                </section>

            </div>
        </div>
    );
}
