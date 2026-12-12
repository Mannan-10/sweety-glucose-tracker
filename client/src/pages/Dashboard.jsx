import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
    const { user, logout } = useAuth();

    return (
        <div className="min-h-screen bg-slate-50 p-8">

            <div className="max-w-5xl mx-auto">

                <div className="flex items-center justify-between">

                    <h1 className="text-3xl font-bold">
                        Welcome, {user?.name}
                    </h1>

                    <button
                        onClick={logout}
                        className="bg-emerald-600 text-white px-5 py-2 rounded-lg"
                    >
                        Logout
                    </button>
                </div>

                <div className="mt-8 bg-white border border-slate-200 rounded-xl p-6">

                    <h2 className="text-xl font-semibold text-emerald-700">
                        Authentication successful!
                    </h2>

                    <p className="mt-2 text-slate-500">
                        Your account is connected to the Sweety backend.
                    </p>

                    <p className="mt-4">
                        Email: {user?.email}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;