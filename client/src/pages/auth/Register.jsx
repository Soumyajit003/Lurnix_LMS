
import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { AppContext } from "../../context/AppContext";

const Register = () => {
    const { register } = useContext(AppContext);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("student");

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (password.length < 8) {
            return;
        }

        try {
            setLoading(true);
            await register(name.trim(), email.trim(), password, role);
        } catch (error) {
            console.error("Registration failed:", error);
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

                {/* Registration Card */}
                <div className="bg-purple-950/30 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl shadow-purple-950/40 p-7 sm:p-9">

                    <div className="text-center mb-7">
                        <h1 className="text-3xl font-bold text-white">
                            Create Account
                        </h1>

                        <p className="text-gray-400 text-sm mt-2">
                            Join Lurnix and start your learning journey.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Name */}
                        <div>
                            <label className="block text-sm font-medium text-gray-200 mb-2">
                                Full Name
                            </label>

                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your full name"
                                autoComplete="name"
                                required
                                className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/10 text-white placeholder-gray-500 outline-none transition-all focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                            />
                        </div>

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
                            <label className="block text-sm font-medium text-gray-200 mb-2">
                                Password
                            </label>

                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Create a password"
                                    autoComplete="new-password"
                                    minLength={8}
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

                            <p className="text-xs text-gray-500 mt-2">
                                Password must contain at least 8 characters.
                            </p>
                        </div>

                        {/* Role Selection */}
                        <div>
                            <label className="block text-sm font-medium text-gray-200 mb-3">
                                I want to join as
                            </label>

                            <div className="grid grid-cols-2 gap-3">

                                <button
                                    type="button"
                                    onClick={() => setRole("student")}
                                    className={`p-4 rounded-xl border text-center transition-all ${
                                        role === "student"
                                            ? "border-purple-500 bg-purple-600/20 text-white ring-2 ring-purple-500/20"
                                            : "border-white/10 bg-black/20 text-gray-400 hover:border-purple-400/50"
                                    }`}
                                >
                                    <p className="font-semibold text-sm">Student</p>
                                    <p className="text-xs mt-1 opacity-70">
                                        Learn courses
                                    </p>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setRole("educator")}
                                    className={`p-4 rounded-xl border text-center transition-all ${
                                        role === "educator"
                                            ? "border-purple-500 bg-purple-600/20 text-white ring-2 ring-purple-500/20"
                                            : "border-white/10 bg-black/20 text-gray-400 hover:border-purple-400/50"
                                    }`}
                                >
                                    <p className="font-semibold text-sm">Educator</p>
                                    <p className="text-xs mt-1 opacity-70">
                                        Teach courses
                                    </p>
                                </button>

                            </div>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading || password.length < 8}
                            className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold transition-all duration-200 shadow-lg shadow-purple-900/30 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading ? "Creating account..." : "Create Account"}
                        </button>

                    </form>

                    {/* Login Link */}
                    <p className="text-center text-sm text-gray-400 mt-7">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="text-purple-400 hover:text-purple-300 font-semibold transition-colors"
                        >
                            Sign In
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

export default Register;
