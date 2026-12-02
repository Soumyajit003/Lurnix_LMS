
import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { AppContext } from "../../context/AppContext";

const Login = () => {
    const { login } = useContext(AppContext);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email.trim() || !password) {
            return;
        }

        try {
            setLoading(true);
            await login(email.trim(), password);
        } catch (error) {
            console.error("Login failed:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-black via-[#0f0524] to-[#2B0F5A]">

            {/* Background glow effects */}
            <div className="fixed top-20 left-10 w-72 h-72 bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />
            <div className="fixed bottom-10 right-10 w-80 h-80 bg-violet-700/20 rounded-full blur-[130px] pointer-events-none" />

            <div className="relative w-full max-w-md">

                {/* Logo */}
                <Link to="/" className="flex justify-center mb-8">
                    <span className="text-3xl font-bold tracking-wide text-white">
                        Lurnix<span className="text-purple-500">.</span>
                    </span>
                </Link>

                {/* Login Card */}
                <div className="bg-purple-950/30 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl shadow-purple-950/40 p-7 sm:p-9">

                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-white">
                            Welcome Back
                        </h1>

                        <p className="text-gray-400 text-sm mt-2">
                            Sign in to continue your learning journey.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-gray-200 mb-2">
                                Email Address
                            </label>

                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                autoComplete="email"
                                required
                                className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/10 text-white placeholder-gray-500 outline-none transition-all focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-sm font-medium text-gray-200">
                                    Password
                                </label>
                            </div>

                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    className="w-full px-4 py-3 pr-16 rounded-xl bg-black/30 border border-white/10 text-white placeholder-gray-500 outline-none transition-all focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-purple-400 hover:text-purple-300 transition-colors"
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold transition-all duration-200 shadow-lg shadow-purple-900/30 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading ? "Signing in..." : "Sign In"}
                        </button>

                    </form>

                    {/* Registration Link */}
                    <p className="text-center text-sm text-gray-400 mt-7">
                        Don't have an account?{" "}
                        <Link
                            to="/register"
                            className="text-purple-400 hover:text-purple-300 font-semibold transition-colors"
                        >
                            Create Account
                        </Link>
                    </p>

                </div>

                <p className="text-center text-xs text-gray-500 mt-6">
                    © {new Date().getFullYear()} Lurnix. All rights reserved.
                </p>

            </div>
        </div>
    );
};

export default Login;
