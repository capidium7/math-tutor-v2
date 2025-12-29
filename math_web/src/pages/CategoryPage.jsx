import React, { useState, useEffect, useContext } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { UserDataContext } from '../contexts/UserDataContext';
import SEO from '../components/SEO';
import ProgressBar from '../components/ProgressBar';
import QuestionCard from '../components/QuestionCard';
import FilterSortSidebar from '../components/FilterSortSidebar';

const CategoryPage = ({ taxonomy }) => {
    const { categoryId } = useParams();
    const [categoryName, setCategoryName] = useState('');
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState('difficulty');
    const [filterStatus, setFilterStatus] = useState('All');
    const { data } = useContext(UserDataContext) || { data: { status: {} } }; // 'difficulty', 'year_desc', 'year_asc'
    const location = useLocation();

    useEffect(() => {
        if (location.hash && questions.length > 0) {
            const id = location.hash.replace('#', '');
            // Use a slight timeout to ensure rendering is complete
            setTimeout(() => {
                const element = document.getElementById(id);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    // Optional: Add a temporary highlight class
                    element.classList.add('ring-2', 'ring-indigo-500', 'ring-offset-2');
                    setTimeout(() => {
                        element.classList.remove('ring-2', 'ring-indigo-500', 'ring-offset-2');
                    }, 2000);
                }
            }, 100);
        }
    }, [location.hash, questions]);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                // 1. Find the category node in the taxonomy to get its name and question list
                let targetNode = null;
                const findNode = (nodes) => {
                    for (const node of nodes) {
                        if (node.id === categoryId) return node;
                        if (node.children) {
                            const found = findNode(node.children);
                            if (found) return found;
                        }
                        if (node.tags) {
                            const found = findNode(node.tags);
                            if (found) return found;
                        }
                    }
                    return null;
                };

                if (taxonomy && taxonomy.categories) {
                    targetNode = findNode(taxonomy.categories);
                }

                if (targetNode) {
                    setCategoryName(targetNode.name);

                    // 2. Fetch the full JSON for each question in this category
                    // (The taxonomy only has metadata, we need the content)
                    if (targetNode.questions) {
                        const promises = targetNode.questions.map(q =>
                            fetch(`/questions/${q.id}.json?v=${new Date().getTime()}`).then(res => res.json())
                        );
                        const fullQuestions = await Promise.all(promises);
                        setQuestions(fullQuestions);
                    } else {
                        setQuestions([]);
                    }
                }
            } catch (err) {
                console.error("Failed to load category data", err);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [categoryId, taxonomy]);

    // Filter Logic
    const filteredQuestions = questions.filter(q => {
        if (filterStatus === 'All') return true;
        const status = data.status[q.id] || 'Untested';
        return status === filterStatus;
    });

    // Sort Logic
    const sortedQuestions = [...filteredQuestions].sort((a, b) => {
        if (sortBy === 'difficulty') {
            // Primary: Difficulty (asc), Secondary: Year (desc)
            if (a.difficulty !== b.difficulty) return a.difficulty - b.difficulty;
            return b.metadata.year - a.metadata.year;
        } else if (sortBy === 'difficulty_desc') {
            // Primary: Difficulty (desc), Secondary: Year (desc)
            if (a.difficulty !== b.difficulty) return b.difficulty - a.difficulty;
            return b.metadata.year - a.metadata.year;
        } else if (sortBy === 'year_desc') {
            // Primary: Year (desc), Secondary: Number (asc)
            if (a.metadata.year !== b.metadata.year) return b.metadata.year - a.metadata.year;
            return a.metadata.number - b.metadata.number;
        } else if (sortBy === 'year_asc') {
            // Primary: Year (asc), Secondary: Number (asc)
            if (a.metadata.year !== b.metadata.year) return a.metadata.year - b.metadata.year;
            return a.metadata.number - b.metadata.number;
        }
        return 0;
    });

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div>
            <SEO
                title={categoryName}
                description={`Practice ${categoryName} problems from the Math Atlas. Master this topic with our interactive atlas.`}
                url={`/category/${categoryId}`}
            />
            <div className="mb-8">
                <h2 className="text-3xl font-bold text-slate-900 mb-2">{categoryName}</h2>
                <p className="text-slate-500">Practice problems focused on {categoryName}.</p>
            </div>

            <ProgressBar questions={questions} />

            {/* Two-column layout: Questions on left, Controls on right */}
            <div className="flex gap-6">
                {/* Main content - Questions */}
                <div className="flex-1 min-w-0">
                    <div className="space-y-8">
                        {sortedQuestions.map(q => (
                            <QuestionCard key={q.id} question={q} />
                        ))}
                        {sortedQuestions.length === 0 && (
                            <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
                                <p className="text-slate-500">No questions found for this category yet.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar - Filter and Sort Controls */}
                <FilterSortSidebar
                    filterStatus={filterStatus}
                    setFilterStatus={setFilterStatus}
                    sortBy={sortBy}
                    setSortBy={setSortBy}
                    questions={sortedQuestions}
                    sortOptions={[
                        { value: 'difficulty', label: 'Difficulty (Easy to Hard)' },
                        { value: 'difficulty_desc', label: 'Difficulty (Hard to Easy)' },
                        { value: 'year_desc', label: 'Year (Newest First)' },
                        { value: 'year_asc', label: 'Year (Oldest First)' }
                    ]}
                />
            </div>
        </div>
    );
};

export default CategoryPage;
