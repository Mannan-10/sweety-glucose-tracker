import { useState } from "react";
import {
    Link,
    Navigate,
    useNavigate
} from "react-router-dom";

import {
    Activity,
    LoaderCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/constants";

const Register = () => {
    const { register, user } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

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

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (form.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        setLoading(true);

        try {
            await register({
                name: form.name,
                email: form.email,
                password: form.password
            });

            navigate("/login", {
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

    const fields = [
        {
            name: "name",
            label: "Full name",
            type: "text",
            placeholder: "Enter your name",
            autoComplete: "name"
        },
        {
            name: "email",
            label: "Email address",
            type: "email",
            placeholder: "you@example.com",
            autoComplete: "email"
        },
        {
            name: "password",
            label: "Password",
            type: "password",
            placeholder: "At least 8 characters",
            autoComplete: "new-password"
        },
        {
            name: "confirmPassword",
            label: "Confirm password",
            type: "password",
            placeholder: "Re-enter your password",
            autoComplete: "new-password"
        }
    ];

    return (
        <div className="min-h-screen flex items-center justify-center bg-emerald-50 p-4">

            <div className="w-full max-w-md bg-white rounded-2xl border border-emerald-100 shadow-sm p-8">

                <div className="text-center mb-7">
                    <div className="mx-auto w-14 h-14 rounded-xl bg-emerald-600 text-white flex items-center justify-center mb-3">
                        <Activity size={30} />
                    </div>

                    <h1 className="text-2xl font-bold text-emerald-700">
                        Sweety
                    </h1>

                    <h2 className="text-2xl font-bold mt-4">
                        Create your account
                    </h2>

                    <p className="text-sm text-slate-500 mt-2">
                        Start tracking your glucose readings.
                    </p>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="bg-red-50 text-red-700 rounded-lg p-3 text-sm mb-4"
                    >
                        {error}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-4"
                >
                    {fields.map(field => (
                        <div key={field.name}>

                            <label
                                htmlFor={field.name}
                                className="block text-sm font-medium mb-2"
                            >
                                {field.label}
                            </label>

                            <input
                                id={field.name}
                                name={field.name}
                                type={field.type}
                                placeholder={field.placeholder}
                                autoComplete={field.autoComplete}
                                value={form[field.name]}
                                onChange={handleChange}
                                required
                                className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                        </div>
                    ))}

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

                        {loading
                            ? "Creating account..."
                            : "Create account"
                        }
                    </button>
                </form>

                <p className="text-center text-sm text-slate-500 mt-6">
                    Already have an account?{" "}

                    <Link
                        to="/login"
                        className="text-emerald-600 font-semibold hover:underline"
                    >
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Register;