import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";

import {
    Activity,
    LayoutDashboard,
    ClipboardList,
    BarChart3,
    LogOut,
    Menu,
    X
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const Layout = () => {
    const { user, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);

    const navigation = [
        {
            name: "Dashboard",
            path: "/dashboard",
            icon: LayoutDashboard
        },
        {
            name: "My Readings",
            path: "/readings",
            icon: ClipboardList
        },
        {
            name: "Reports",
            path: "/reports",
            icon: BarChart3
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50">

            {/* Mobile header */}
            <header className="md:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between">

                <div className="flex items-center gap-2 text-emerald-700 font-bold text-xl">
                    <Activity />
                    Sweety
                </div>

                <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? <X /> : <Menu />}
                </button>

            </header>

            {/* Mobile overlay */}
            {menuOpen && (
                <div
                    className="fixed inset-0 bg-black/30 z-30 md:hidden"
                    onClick={() => setMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
                fixed inset-y-0 left-0 z-40
                w-64 bg-white border-r border-slate-200
                flex flex-col transition-transform
                ${menuOpen ? "translate-x-0" : "-translate-x-full"}
                md:translate-x-0
            `}>

                <div className="p-6 flex items-center gap-3">

                    <div className="bg-emerald-600 text-white p-2 rounded-xl">
                        <Activity size={26} />
                    </div>

                    <div>
                        <h1 className="text-xl font-bold text-emerald-700">
                            Sweety
                        </h1>

                        <p className="text-xs text-slate-500">
                            Glucose Tracker
                        </p>
                    </div>

                </div>

                <nav className="flex-1 px-4 py-6 space-y-2">

                    <p className="text-xs font-semibold text-slate-400 uppercase px-3 mb-4">
                        Workspace
                    </p>

                    {navigation.map(item => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                onClick={() => setMenuOpen(false)}
                                className={({ isActive }) => `
                                    flex items-center gap-3
                                    px-4 py-3 rounded-lg
                                    text-sm font-medium transition-colors
                                    ${isActive
                                        ? "bg-emerald-50 text-emerald-700"
                                        : "text-slate-600 hover:bg-slate-100"
                                    }
                                `}
                            >
                                <Icon size={20} />
                                {item.name}
                            </NavLink>
                        );
                    })}

                </nav>

                {/* User profile */}
                <div className="border-t border-slate-200 p-4">

                    <div className="flex items-center gap-3 mb-4">

                        <div className="w-10 h-10 shrink-0 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>

                        <div className="min-w-0">
                            <p className="font-semibold truncate">
                                {user?.name}
                            </p>

                            <p className="text-xs text-slate-500 truncate">
                                {user?.email}
                            </p>
                        </div>

                    </div>

                    <button
                        onClick={logout}
                        className="w-full flex items-center gap-3 text-red-600 hover:bg-red-50 p-3 rounded-lg text-sm font-medium"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>

                </div>

            </aside>

            {/* Page content */}
            <main className="md:ml-64 p-4 md:p-8">
                <div className="max-w-7xl mx-auto">
                    <Outlet />
                </div>
            </main>

        </div>
    );
};

export default Layout;