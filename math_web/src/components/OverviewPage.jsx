import React, { useContext, useMemo } from 'react';
import { UserDataContext } from '../contexts/UserDataContext';
import { Link } from 'react-router-dom';
import { PieChart, BarChart2, Calendar, Layers, Award, TrendingUp, CheckCircle2, Tag, Gamepad2, Blocks, Dumbbell, Key, Youtube, Brain, Palette, Trophy, Zap, Sparkles } from 'lucide-react';
import clsx from 'clsx';

const OverviewPage = ({ taxonomy }) => {
    const { data } = useContext(UserDataContext);

    // Calculate Stats
    const stats = useMemo(() => {
        if (!taxonomy) return null;

        // Overall
        const uniqueIds = new Set();
        // Iterate years 1985-2024 to find all questions
        for (let y = 1985; y <= 2024; y++) {
            if (taxonomy.tags && taxonomy.tags[y]) {
                taxonomy.tags[y].forEach(q => uniqueIds.add(q.id));
            }
        }

        const total = uniqueIds.size;
        let mastered = 0;
        let resolved = 0;
        let wrong = 0;
        uniqueIds.forEach(id => {
            if (data.status[id] === 'Mastered') mastered++;
            else if (data.status[id] === 'Resolved') resolved++;
            else if (data.status[id] === 'Got It Wrong') wrong++;
        });

        // By Year
        const years = [];
        for (let y = 2024; y >= 1985; y--) {
            if (y === 2021) continue; // Skip 2021 (no AMC8)
            const qs = taxonomy.tags?.[y] || [];
            if (qs.length === 0) continue;

            let m = 0, r = 0, w = 0;
            qs.forEach(q => {
                if (data.status[q.id] === 'Mastered') m++;
                else if (data.status[q.id] === 'Resolved') r++;
                else if (data.status[q.id] === 'Got It Wrong') w++;
            });
            years.push({ year: y, total: qs.length, mastered: m, resolved: r, wrong: w });
        }

        // By Category (Top Level)
        const categories = (taxonomy.categories || []).map(cat => {
            const ids = cat.allQuestionIds || [];
            let m = 0, r = 0, w = 0;
            ids.forEach(id => {
                if (data.status[id] === 'Mastered') m++;
                else if (data.status[id] === 'Resolved') r++;
                else if (data.status[id] === 'Got It Wrong') w++;
            });
            return { ...cat, mastered: m, resolved: r, wrong: w };
        });

        // By Difficulty
        const difficulties = [];
        for (let d = 1; d <= 5; d++) {
            const tag = `Difficulty ${d}`;
            const qs = taxonomy.tags?.[tag] || [];
            let m = 0, r = 0, w = 0;
            qs.forEach(q => {
                if (data.status[q.id] === 'Mastered') m++;
                else if (data.status[q.id] === 'Resolved') r++;
                else if (data.status[q.id] === 'Got It Wrong') w++;
            });
            difficulties.push({ level: d, total: qs.length, mastered: m, resolved: r, wrong: w });
        }

        // By Tag (Topic Tags)
        const topicTags = [];
        if (taxonomy.tags) {
            Object.keys(taxonomy.tags).forEach(key => {
                // Filter out Years (4 digits)
                if (/^\d{4}$/.test(key)) return;
                // Filter out Difficulty
                if (key.startsWith('Difficulty ')) return;

                const qs = taxonomy.tags[key];
                let m = 0, r = 0, w = 0;
                qs.forEach(q => {
                    if (data.status[q.id] === 'Mastered') m++;
                    else if (data.status[q.id] === 'Resolved') r++;
                    else if (data.status[q.id] === 'Got It Wrong') w++;
                });

                topicTags.push({ name: key, total: qs.length, mastered: m, resolved: r, wrong: w });
            });
            // Sort by count descending
            topicTags.sort((a, b) => b.total - a.total);
        }

        return { total, mastered, resolved, wrong, years, categories, difficulties, topicTags };
    }, [taxonomy, data.status]);

    if (!stats) return <div className="p-8 flex justify-center text-slate-400">Loading stats...</div>;

    const overallPct = stats.total > 0 ? ((stats.mastered + stats.resolved + stats.wrong) / stats.total) * 100 : 0;

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Progress Overview</h1>
                <p className="text-slate-500 mt-1">Track your mastery across all Math dimensions.</p>
            </div>

            {/* Hero Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Overall Card */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-6">
                    <div className="relative w-24 h-24 shrink-0">
                        {/* Multi-segment SVG Circle */}
                        <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                            {/* Background circle */}
                            <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#f1f5f9" strokeWidth="3" />

                            {/* Mastered segment (green) */}
                            <path
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                fill="none"
                                stroke="#16a34a"
                                strokeWidth="3"
                                strokeDasharray={`${(stats.mastered / stats.total) * 100}, 100`}
                            />

                            {/* Resolved segment (yellow) */}
                            <path
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                fill="none"
                                stroke="#eab308"
                                strokeWidth="3"
                                strokeDasharray={`${(stats.resolved / stats.total) * 100}, 100`}
                                strokeDashoffset={`${-(stats.mastered / stats.total) * 100}`}
                            />

                            {/* Wrong segment (red) */}
                            <path
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                fill="none"
                                stroke="#ef4444"
                                strokeWidth="3"
                                strokeDasharray={`${(stats.wrong / stats.total) * 100}, 100`}
                                strokeDashoffset={`${-((stats.mastered + stats.resolved) / stats.total) * 100}`}
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center flex-col">
                            <span className="text-xl font-bold text-slate-900">{Math.round(overallPct)}%</span>
                        </div>
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-1">Total Progress</div>
                        <div className="text-3xl font-bold text-slate-900">{stats.mastered + stats.resolved + stats.wrong} <span className="text-lg text-slate-400 font-normal">/ {stats.total}</span></div>
                        <div className="flex flex-wrap gap-2 mt-2 text-xs font-medium">
                            <span className="text-green-600 flex items-center gap-1"><div className="w-2 h-2 bg-green-600 rounded-full"></div> {stats.mastered} Mastered</span>
                            <span className="text-yellow-600 flex items-center gap-1"><div className="w-2 h-2 bg-yellow-600 rounded-full"></div> {stats.resolved} Resolved</span>
                            <span className="text-red-600 flex items-center gap-1"><div className="w-2 h-2 bg-red-600 rounded-full"></div> {stats.wrong} Wrong</span>
                        </div>
                    </div>
                </div>

                {/* Motivation Card */}
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-xl shadow-sm text-white md:col-span-2 flex items-center justify-between relative overflow-hidden">
                    {(() => {
                        const tips = [
                            {
                                icon: Gamepad2,
                                text: "Think of math like leveling up in a video game - each problem you solve makes you stronger! 💪"
                            },
                            {
                                icon: Blocks,
                                text: "Just like building in Minecraft, math is all about putting blocks together. Start with the basics and build something amazing! 🧱"
                            },
                            {
                                icon: TrendingUp,
                                text: "Getting a problem wrong is like missing a shot in basketball - it just means you're learning where to aim next time! 🏀"
                            },
                            {
                                icon: Key,
                                text: "Math is like a secret code that unlocks everything - from building rockets to creating video games. You're learning the cheat codes to life! 🚀"
                            },
                            {
                                icon: Youtube,
                                text: "Remember: Even your favorite YouTubers had to practice before they got good. Every math problem is practice for your brain! 🎮"
                            },
                            {
                                icon: Dumbbell,
                                text: "Stuck on a hard problem? That's your brain doing push-ups! The harder it is, the stronger you're getting. 🧠"
                            },
                            {
                                icon: Palette,
                                text: "Math is like Roblox - there are infinite ways to solve a problem. Be creative and try different strategies! 🎨"
                            },
                            {
                                icon: Trophy,
                                text: "Pro tip: Solve one problem from each difficulty level every week. It's like training for different sports - you become an all-around champion! 🏆"
                            },
                            {
                                icon: Zap,
                                text: "Think of 'Got It Wrong' problems as your training montage. Every hero has one before they win! Come back and crush them later! ⚡"
                            },
                            {
                                icon: Sparkles,
                                text: "Math is the ultimate superpower - it helps you understand patterns, predict the future, and solve real-world puzzles. You're basically training to be a superhero! 🦸"
                            }
                        ];
                        const randomTip = tips[Math.floor(Math.random() * tips.length)];
                        const IconComponent = randomTip.icon;

                        return (
                            <>
                                <div className="relative z-10 flex items-start gap-4">
                                    <div className="shrink-0 bg-white/20 p-3 rounded-lg">
                                        <IconComponent size={32} className="text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold mb-2">Keep it up!</h3>
                                        <p className="text-indigo-100 text-sm leading-relaxed">
                                            {randomTip.text}
                                        </p>
                                    </div>
                                </div>
                                <Award size={80} className="text-white/10 absolute right-4 bottom-[-10px] transform rotate-12" />
                            </>
                        );
                    })()}
                </div>
            </div>

            {/* By Year Grid */}
            <section>
                <div className="flex items-center gap-2 mb-4">
                    <Calendar className="text-slate-400" size={20} />
                    <h2 className="text-xl font-bold text-slate-800">Progress by Year</h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                    {stats.years.map(y => {
                        const masteredPct = (y.mastered / y.total) * 100;
                        const resolvedPct = (y.resolved / y.total) * 100;
                        const wrongPct = (y.wrong / y.total) * 100;
                        const totalPct = (y.mastered + y.resolved + y.wrong) / y.total;
                        return (
                            <Link to={`/year/${y.year}`} key={y.year} className="group bg-white border border-slate-200 rounded-lg p-3 hover:border-indigo-300 hover:shadow-md transition-all relative overflow-hidden">
                                <div className="absolute bottom-0 left-0 h-1 flex w-full">
                                    <div className="h-full bg-green-600 transition-all" style={{ width: `${masteredPct}%` }}></div>
                                    <div className="h-full bg-yellow-500 transition-all" style={{ width: `${resolvedPct}%` }}></div>
                                    <div className="h-full bg-red-500 transition-all" style={{ width: `${wrongPct}%` }}></div>
                                </div>
                                <div className="text-lg font-bold text-slate-700 group-hover:text-indigo-600">{y.year}</div>
                                <div className="text-xs text-slate-400 mt-1 flex justify-between">
                                    <span>{y.mastered + y.resolved + y.wrong}/{y.total}</span>
                                    <span>{Math.round(totalPct * 100)}%</span>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* By Category */}
                <section className="flex flex-col">
                    <div className="flex items-center gap-2 mb-4">
                        <Layers className="text-slate-400" size={20} />
                        <h2 className="text-xl font-bold text-slate-800">By Category</h2>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between gap-4 flex-1">
                        {stats.categories.map(cat => {
                            const masteredPct = cat.count > 0 ? (cat.mastered / cat.count) * 100 : 0;
                            const resolvedPct = cat.count > 0 ? (cat.resolved / cat.count) * 100 : 0;
                            const wrongPct = cat.count > 0 ? (cat.wrong / cat.count) * 100 : 0;
                            return (
                                <Link to={`/category/${cat.id}`} key={cat.id} className="block group">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="font-medium text-slate-700 group-hover:text-indigo-600 transition-colors">{cat.name}</span>
                                        <span className="text-sm text-slate-500">{cat.mastered + cat.resolved + cat.wrong} / {cat.count}</span>
                                    </div>
                                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden flex">
                                        <div className="h-full bg-green-600 transition-all duration-500" style={{ width: `${masteredPct}%` }}></div>
                                        <div className="h-full bg-yellow-500 transition-all duration-500" style={{ width: `${resolvedPct}%` }}></div>
                                        <div className="h-full bg-red-500 transition-all duration-500" style={{ width: `${wrongPct}%` }}></div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </section>

                {/* By Difficulty */}
                <section className="flex flex-col">
                    <div className="flex items-center gap-2 mb-4">
                        <BarChart2 className="text-slate-400" size={20} />
                        <h2 className="text-xl font-bold text-slate-800">By Difficulty</h2>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6 flex-1">
                        {stats.difficulties.map(d => {
                            return (
                                <Link to={`/tag/Difficulty ${d.level}`} key={d.level} className="block hover:bg-slate-50 rounded-md -mx-2 px-2 py-1 transition-colors group">
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="font-medium text-slate-600 group-hover:text-indigo-600 transition-colors">Level {d.level}</span>
                                        <span className="text-slate-400">{d.mastered + d.resolved + d.wrong}/{d.total}</span>
                                    </div>
                                    <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                                        <div className="h-full bg-green-600 transition-all duration-500" style={{ width: `${(d.mastered / d.total) * 100}%` }}></div>
                                        <div className="h-full bg-yellow-500 transition-all duration-500" style={{ width: `${(d.resolved / d.total) * 100}%` }}></div>
                                        <div className="h-full bg-red-500 transition-all duration-500" style={{ width: `${(d.wrong / d.total) * 100}%` }}></div>
                                    </div>
                                </Link>
                            )
                        })}
                    </div>
                </section>
            </div>

            {/* By Topic Tag */}
            <section>
                <div className="flex items-center gap-2 mb-4">
                    <Tag className="text-slate-400" size={20} />
                    <h2 className="text-xl font-bold text-slate-800">By Topic Tag</h2>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {stats.topicTags.map(tag => {
                        const masteredPct = tag.total > 0 ? (tag.mastered / tag.total) * 100 : 0;
                        const resolvedPct = tag.total > 0 ? (tag.resolved / tag.total) * 100 : 0;
                        const wrongPct = tag.total > 0 ? (tag.wrong / tag.total) * 100 : 0;
                        return (
                            <Link to={`/tag/${encodeURIComponent(tag.name)}`} key={tag.name} className="bg-white border border-slate-200 rounded-lg p-3 hover:border-indigo-300 hover:shadow-sm transition-all group">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="font-medium text-sm text-slate-700 group-hover:text-indigo-600 line-clamp-1" title={tag.name}>{tag.name}</span>
                                    <span className="text-xs text-slate-400 shrink-0 ml-2">{tag.mastered + tag.resolved + tag.wrong}/{tag.total}</span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden flex">
                                    <div className="h-full bg-green-600 transition-all duration-500" style={{ width: `${masteredPct}%` }}></div>
                                    <div className="h-full bg-yellow-500 transition-all duration-500" style={{ width: `${resolvedPct}%` }}></div>
                                    <div className="h-full bg-red-500 transition-all duration-500" style={{ width: `${wrongPct}%` }}></div>
                                </div>
                            </Link>
                        )
                    })}
                </div>
            </section>
        </div>
    );
};

export default OverviewPage;
