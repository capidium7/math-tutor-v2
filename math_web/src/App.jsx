import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import 'katex/dist/katex.min.css';

// Contexts
import { AuthProvider } from './contexts/AuthContext';
import { UserDataProvider } from './contexts/UserDataContext';
import { ActiveQuestionProvider } from './contexts/ActiveQuestionContext';

// Components
import Layout from './components/Layout';
import FloatingAITutor from './components/FloatingAITutor';
import OverviewPage from './components/OverviewPage';
import ConquerorsMap from './components/ConquerorsMap';
import TagMatrixPage from './components/TagMatrixPage';
import DebugPage from './components/DebugPage';

// Pages
import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage';
import YearPage from './pages/YearPage';
import TagPage from './pages/TagPage';
import CommonTagsPage from './pages/CommonTagsPage';
import FavoritesPage from './pages/FavoritesPage';

// Utils
import { enrichTaxonomyWithCounts } from './utils/taxonomy';

function App() {
  const [taxonomy, setTaxonomy] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Add cache busting to ensure we get the latest category map
    fetch(`/category_map.json?v=${new Date().getTime()}`)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then(data => {
        try {
          // Calculate counts before setting state
          if (data.categories) {
            enrichTaxonomyWithCounts(data.categories);
          }
          setTaxonomy(data);
        } catch (e) {
          console.error("Error enriching taxonomy:", e);
          setError(e.message);
        }
      })
      .catch(err => {
        console.error("Failed to load taxonomy", err);
        setError(err.message);
      });
  }, []);

  if (error) {
    return (
      <div className="p-8 text-red-600">
        <h1 className="text-2xl font-bold">Critical Error</h1>
        <p>Failed to load application data: {error}</p>
        <p>Check console for details.</p>
      </div>
    );
  }

  if (!taxonomy) return <div className="p-8">Loading taxonomy...</div>;

  return (
    <AuthProvider>
      <UserDataProvider>
        <ActiveQuestionProvider>
          <Router>
            <Layout taxonomy={taxonomy}>
              <Routes>
                <Route path="/" element={<HomePage taxonomy={taxonomy} />} />
                <Route path="/category/:categoryId" element={<CategoryPage taxonomy={taxonomy} />} />
                <Route path="/year/:year" element={<YearPage taxonomy={taxonomy} />} />
                <Route path="/overview" element={<OverviewPage taxonomy={taxonomy} />} />
                <Route path="/map" element={<ConquerorsMap taxonomy={taxonomy} />} />
                <Route path="/matrix" element={<TagMatrixPage taxonomy={taxonomy} />} />
                <Route path="/tag/:tagName" element={<TagPage taxonomy={taxonomy} />} />
                <Route path="/common-tags" element={<CommonTagsPage taxonomy={taxonomy} />} />
                <Route path="/favorites" element={<FavoritesPage taxonomy={taxonomy} />} />
                <Route path="/debug" element={<DebugPage taxonomy={taxonomy} />} />
              </Routes>
            </Layout>
            {/* Floating AI Tutor - available on all pages */}
            <FloatingAITutor />
          </Router>
        </ActiveQuestionProvider>
      </UserDataProvider>
    </AuthProvider>
  );
}

export default App;
