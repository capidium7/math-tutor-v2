import React from 'react';
import { Helmet } from 'react-helmet-async';

const SEO = ({ title, description, keywords, image, url }) => {
    const siteTitle = "Math Atlas | Master Math Competitions with AI";
    const defaultDescription = "The ultimate math competition practice platform. Explore years of competition problems with Sparky, your AI tutor. Master math competitions, track progress, and conquer the test.";
    const defaultKeywords = "Math Competition, AMC, American Mathematics Competitions, Math Atlas, Sparky AI, Math Tutor, Middle School Math, Math Olympiad, Math Practice, Math Problems";
    // TODO: Update these URLs after deploying to new domain
    const defaultImage = "/logo.png"; // Using relative path for local dev
    const siteUrl = ""; // Leave empty for relative URLs until new domain is set

    const finalTitle = title ? `${title} | Math Atlas` : siteTitle;
    const finalDescription = description || defaultDescription;
    const finalKeywords = keywords || defaultKeywords;
    const finalImage = image || defaultImage;
    const finalUrl = url ? `${siteUrl}${url}` : siteUrl;

    return (
        <Helmet>
            {/* Standard Metadata */}
            <title>{finalTitle}</title>
            <meta name="description" content={finalDescription} />
            <meta name="keywords" content={finalKeywords} />

            {/* Open Graph / Facebook */}
            <meta property="og:type" content="website" />
            <meta property="og:url" content={finalUrl} />
            <meta property="og:title" content={finalTitle} />
            <meta property="og:description" content={finalDescription} />
            <meta property="og:image" content={finalImage} />

            {/* Twitter */}
            <meta property="twitter:card" content="summary_large_image" />
            <meta property="twitter:url" content={finalUrl} />
            <meta property="twitter:title" content={finalTitle} />
            <meta property="twitter:description" content={finalDescription} />
            <meta property="twitter:image" content={finalImage} />
        </Helmet>
    );
};

export default SEO;
