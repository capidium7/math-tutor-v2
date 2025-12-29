import React, { useState, useEffect, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import GlobalProgressBar from './GlobalProgressBar';
import { ActiveQuestionContext } from '../contexts/ActiveQuestionContext';

const Layout = ({ children, taxonomy }) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const location = useLocation();
    const { setActiveQuestion } = useContext(ActiveQuestionContext);

    useEffect(() => {
        setActiveQuestion(null);
    }, [location.pathname, setActiveQuestion]);

    return (
        <div className="flex h-screen bg-slate-50 text-slate-900 font-sans">
            {/* Sidebar */}
            <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} taxonomy={taxonomy} />

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <GlobalProgressBar taxonomy={taxonomy} />

                {/* Mobile Header - only visible on small screens */}
                <header className="lg:hidden bg-white border-b border-slate-200 h-16 flex items-center px-6 justify-between shadow-sm z-20 sticky top-0">
                    <div className="flex items-center">
                        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-slate-500 mr-4">
                            <Menu size={24} />
                        </button>
                        <Link to="/" className="flex items-center gap-2">
                            <img src="/logo.png" alt="Logo" className="h-10 w-10 object-contain" />
                            <span className="text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                Math Atlas
                            </span>
                        </Link>
                    </div>
                </header>

                {/* Scrollable Area */}
                <main className="flex-1 overflow-y-auto p-4 lg:p-6">
                    <div className="w-full mr-auto ml-0 lg:pr-[540px]">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
