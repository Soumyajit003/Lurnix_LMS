
import React, { useContext } from "react";
import { assets } from "../../assets/assets";
import { Link } from "react-router-dom";
import { AppContext } from "../../context/AppContext";

const Navbar = ({ bgColor }) => {

    const { userData, isEducator, logout } = useContext(AppContext);

    // Avoid displaying the educator navbar for non-educators.
    if (!isEducator || !userData) return null;

    return (
        <div className={`flex items-center justify-between px-4 md:px-8 border-b border-white/10 py-3 bg-black/40 backdrop-blur-md ${bgColor || ""}`}>

            <Link to="/">
                <img
                    src={assets.logo}
                    alt="Logo"
                    className="w-28 lg:w-32"
                />
            </Link>

            <div className="flex items-center gap-5 text-gray-300 relative">

                <p>
                    Hi! {userData.name}
                </p>

                <button
                    onClick={logout}
                    className="px-4 py-2 rounded-full border border-purple-500/50 text-purple-300 hover:bg-purple-600/20 transition-colors"
                >
                    Logout
                </button>

            </div>
        </div>
    );
};

export default Navbar;
