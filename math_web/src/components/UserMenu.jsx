import React from 'react';
import { User, LogOut } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { isFirebaseConfigured } from '../firebase';

const UserMenu = () => {
    const { user, login, logout } = React.useContext(AuthContext);

    const handleFirebaseLogin = () => {
        login('firebase');
    };

    const handleMockLogin = () => {
        login({
            name: "Demo Student",
            picture: "https://api.dicebear.com/7.x/notionists/svg?seed=Felix",
            email: "student@example.com",
            provider: 'local'
        });
    };

    if (user) {
        return (
            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                <div className="flex items-center gap-2">
                    {user.picture ? (
                        <img
                            src={user.picture}
                            alt={user.name}
                            className="w-8 h-8 rounded-full border border-slate-200 bg-white object-cover"
                        />
                    ) : (
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 border border-indigo-200">
                            <User size={16} />
                        </div>
                    )}
                    <div className="hidden md:block text-left">
                        <div className="text-sm font-medium text-slate-700 leading-tight">{user.name}</div>
                    </div>
                </div>

                <button
                    onClick={logout}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                    title="Sign Out"
                >
                    <LogOut size={18} />
                </button>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-3">
            {import.meta.env.DEV && (
                <button
                    onClick={handleMockLogin}
                    className="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
                >
                    Demo Mode
                </button>
            )}

            {isFirebaseConfigured() && (
                <button
                    onClick={handleFirebaseLogin}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm"
                >
                    <User size={16} />
                    Sign In
                </button>
            )}
        </div>
    );
};

export default UserMenu;
