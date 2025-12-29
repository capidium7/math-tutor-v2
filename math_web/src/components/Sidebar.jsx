import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { X, BarChart2, Grid3X3 } from 'lucide-react';
import clsx from 'clsx';
import UserMenu from './UserMenu';
import ProblemFinder from './ProblemFinder';
import CategoryNavItem from './CategoryNavItem';
import { UserDataContext } from '../contexts/UserDataContext';
import { AuthContext } from '../contexts/AuthContext';
import { isAdmin } from '../firebase';

const Sidebar = ({ sidebarOpen, setSidebarOpen, taxonomy }) => {
    const { user } = useContext(AuthContext);
    const { data } = useContext(UserDataContext) || { data: { bookmarks: [] } };

    return (
        <aside
            className={clsx(
                "fixed inset-y-0 left-0 z-50 w-72 bg-white/80 backdrop-blur-md border-r border-slate-200 transform transition-transform duration-300 ease-in-out flex flex-col",
                sidebarOpen ? "translate-x-0" : "-translate-x-full",
                "lg:relative lg:translate-x-0"
            )}
        >
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white z-10 shrink-0">
                <Link to="/" className="flex items-center gap-3 group">
                    <div className="relative">
                        <div className="absolute inset-0 bg-indigo-400 rounded-full blur opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
                        <img src="/logo.png" alt="Math Atlas Logo" className="relative h-14 w-14 object-contain drop-shadow-sm group-hover:scale-110 group-hover:-rotate-6 transition-all duration-300 ease-out" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-extrabold leading-none tracking-tight text-slate-900">
                            <span className="text-indigo-600">Math</span>
                            <span className="bg-gradient-to-br from-amber-400 to-orange-500 bg-clip-text text-transparent ml-1">Atlas</span>
                        </h1>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">
                            Math Adventure
                        </p>
                    </div>
                </Link>
                <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-slate-600">
                    <X size={24} />
                </button>
            </div>

            {/* Quick Jump Section (Fixed) */}
            <div className="shrink-0 z-20 bg-white relative shadow-sm">
                <ProblemFinder taxonomy={taxonomy} />
            </div>

            {/* Problem Categories Header (Fixed) */}
            <div className="px-4 py-3 border-b border-slate-50 bg-white z-10 text-xs font-semibold text-slate-500 uppercase tracking-wider shadow-sm">
                Problem Categories
            </div>

            {/* Scrollable Categories */}
            <div className="flex-1 overflow-y-auto">
                <nav className="px-4 pb-4 pt-2 space-y-1">
                    {taxonomy?.categories?.filter(cat => cat.count > 5).map((cat) => (
                        <CategoryNavItem key={cat.id} category={cat} depth={0} />
                    ))}
                </nav>
            </div>

            <div className="p-4 border-t border-slate-200 bg-white/50 shrink-0 space-y-2">
                <Link to="/overview" className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-indigo-600 transition-colors group">
                    <span className="w-8 h-8 flex items-center justify-center rounded-full bg-indigo-50 text-indigo-500 mr-3 border border-indigo-100 group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                        <BarChart2 size={16} />
                    </span>
                    <span className="flex-1">Progress Overview</span>
                </Link>

                <Link to="/matrix" className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-indigo-600 transition-colors group">
                    <span className="w-8 h-8 flex items-center justify-center rounded-full bg-purple-50 text-purple-500 mr-3 border border-purple-100 group-hover:bg-purple-100 group-hover:text-purple-600 transition-colors">
                        <Grid3X3 size={16} />
                    </span>
                    <span className="flex-1">Tag Matrix</span>
                </Link>

                <Link to="/favorites" className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-indigo-600 transition-colors group">
                    <span className="w-8 h-8 flex items-center justify-center rounded-full bg-yellow-50 text-yellow-500 mr-3 border border-yellow-100 group-hover:bg-yellow-100 group-hover:text-yellow-600 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                        </svg>
                    </span>
                    <span className="flex-1">My Favorites</span>
                    {data.bookmarks.length > 0 && (
                        <span className="bg-yellow-100 text-yellow-700 text-xs font-bold px-2 py-0.5 rounded-full ml-2">
                            {data.bookmarks.length}
                        </span>
                    )}
                </Link>

                {user && isAdmin(user.uid) && (
                    <Link to="/debug" className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-indigo-600 transition-colors group">
                        <span className="w-8 h-8 flex items-center justify-center rounded-full bg-red-50 text-red-500 mr-3 border border-red-100 group-hover:bg-red-100 group-hover:text-red-600 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /></svg>
                        </span>
                        <span className="flex-1">Debug Tools</span>
                    </Link>
                )}

                <div className="pt-2 border-t border-slate-200">
                    <UserMenu />
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
