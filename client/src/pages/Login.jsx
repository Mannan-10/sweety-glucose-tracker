import { useState } from "react";
import {
    Link,
    Navigate,
    useNavigate
} from "react-router-dom";

import {
    Activity,
    Eye,
    EyeOff,
    LoaderCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/constants";

const Login = () => {
    const { login, user } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm(previous => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            await login(form);

            navigate("/dashboard", {
                replace: true
            });

        } catch (error) {
            setError(getErrorMessage(error));

        } finally {
            setLoading(false);
        }
    };

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-emerald-50 p-4">

            <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm border border-emerald-100">

                <div className="text-center mb-8">
                    <div className="mx-auto w-14 h-14 rounded-xl bg-emerald-600 flex items-center justify-center text-white mb-3">
                        <Activity size={30} />
                    </div>

                    <h1 className="text-2xl font-bold text-emerald-700">
                        Sweety
                    </h1>

                    <h2 className="text-2xl font-bold mt-5">
                        Welcome back
                    </h2>

                    <p className="text-sm text-slate-500 mt-2">
                        Sign in to manage your glucose readings.
                    </p>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="bg-red-50 text-red-700 p-3 rounded-lg text-sm mb-4"
                    >
                        {error}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >
                    <div>
                        <label
                            htmlFor="email"
                            className="block text-sm font-medium mb-2"
                        >
                            Email address
                        </label>

                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            autoComplete="email"
                            required
                            className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="block text-sm font-medium mb-2"
                        >
                            Password
                        </label>

                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                required
                                className="w-full border border-slate-300 rounded-lg p-3 pr-12 outline-none focus:ring-2 focus:ring-emerald-500"
                            />

                            <button
                                type="button"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-3.5 text-slate-500"
                            >
                                {showPassword
                                    ? <EyeOff size={20} />
                                    : <Eye size={20} />
                                }
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg p-3 font-medium flex items-center justify-center gap-2"
                    >
                        {loading && (
                            <LoaderCircle
                                size={18}
                                className="animate-spin"
                            />
                        )}

                        {loading ? "Signing in..." : "Sign in"}
                    </button>
                </form>

                <p className="text-center text-sm text-slate-500 mt-6">
                    Don't have an account?{" "}

                    <Link
                        to="/register"
                        className="text-emerald-600 font-semibold hover:underline"
                    >
                        Create account
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Login;