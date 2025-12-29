import React from 'react';
import parse, { domToReact } from 'html-react-parser';
import { InlineMath, BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';

// Helper to render HTML with Math
// Unified approach: Prioritizes $...$ and $$...$$ delimiters
// Maintains backward compatibility with legacy MathML
const RenderHTML = ({ html, question }) => {
    if (!html) return null;

    // Preprocess HTML to fix p tags containing block math
    let processedHtml = String(html);

    // Replace <p> tags that contain block math delimiters with <div> tags
    // This prevents invalid HTML nesting when BlockMath renders as a div
    processedHtml = processedHtml.replace(/<p>([\s\S]*?)<\/p>/gi, (match, content) => {
        // Check if this p tag contains block math delimiters
        if (content.includes('$$') || content.includes('\\[')) {
            return `<div>${content}</div>`;
        }
        return match;
    });

    // Remove "Answer Choices:" section if present, as we render options separately
    processedHtml = processedHtml.replace(/<p>\s*(?:<strong>)?\s*Answer Choices:?\s*(?:<\/strong>)?[\s\S]*$/i, '');

    // Remove MAA copyright notice
    processedHtml = processedHtml.replace(/The problems and solutions on this page are the property of the MAA's American Mathematics Competitions/gi, '');
    processedHtml = processedHtml.replace(/The problems on this page are the property of the MAA's American Mathematics Competitions/gi, '');

    // Remove problem title headers (e.g., "<h1><a>¶</a> 2023 AMC8 Problem 13</h1>")
    processedHtml = processedHtml.replace(/<h1[^>]*>.*?AMC.*?Problem.*?<\/h1>/gi, '');

    const options = {
        replace: (domNode) => {
            // ============================================
            // PRIORITY 1: Handle $$...$$ (Display Math)
            // ============================================
            if (domNode.type === 'text' && domNode.data && domNode.data.includes('$$')) {
                const parts = domNode.data.split(/\$\$([\s\S]*?)\$\$/g);
                if (parts.length > 1) {
                    return (
                        <>
                            {parts.map((part, index) => {
                                if (index % 2 === 1) {
                                    // Odd indices are math content
                                    return <BlockMath key={index} math={part} renderError={(error) => <div className="text-red-500 text-xs p-1 border border-red-200 bg-red-50 rounded">{error.message}</div>} />;
                                }
                                return part;
                            })}
                        </>
                    );
                }
            }

            // ============================================
            // PRIORITY 2: Handle $...$ (Inline Math)
            // ============================================
            if (domNode.type === 'text' && domNode.data && domNode.data.includes('$')) {
                // Match $...$ but not $$...$$
                // This regex handles escaped dollar signs \$ inside the math block
                // AND uses lookbehind (?<!\\) to ensure the delimiter is not escaped
                const parts = domNode.data.split(/((?<!\\)\$(?!\$)(?:\\.|[^\$])+?(?<!\\)\$(?!\$))/g);
                if (parts.length > 1) {
                    return (
                        <>
                            {parts.map((part, index) => {
                                // Check if this part is a math expression (starts and ends with single $)
                                if (part.match(/^(?<!\\)\$(?!\$).*(?<!\\)\$(?!\$)$/)) {
                                    // Strip the surrounding $ delimiters
                                    const mathContent = part.slice(1, -1);
                                    return <InlineMath key={index} math={mathContent} renderError={(error) => <span className="text-red-500 text-xs">{mathContent}</span>} />;
                                }
                                // Unescape \$ to $ in text parts
                                return part.replace(/\\(\s*)\$/g, '$1$');
                            })}
                        </>
                    );
                }

                // Handle case where there are no math delimiters, but there are escaped dollars
                if (/\\(\s*)\$/.test(domNode.data)) {
                    return domNode.data.replace(/\\(\s*)\$/g, '$1$');
                }
            }

            // ============================================
            // BACKWARD COMPATIBILITY: Legacy formats
            // ============================================

            // Handle <math> tags (MathML - legacy)
            if (domNode.name === 'math') {
                // Try to extract LaTeX if it's appended after MathML
                const textChild = domNode.children?.find(child => child.type === 'text');
                if (textChild && textChild.data) {
                    return <InlineMath math={textChild.data.trim()} renderError={(error) => <span>{textChild.data.trim()}</span>} />;
                }

                // If no LaTeX source, extract text content from MathML
                const extractText = (node) => {
                    if (!node) return '';
                    if (node.type === 'text') return node.data || '';
                    if (node.children) {
                        return node.children.map(extractText).join('');
                    }
                    return '';
                };

                const mathText = extractText(domNode);
                if (mathText) {
                    return <span className="inline-block">{mathText}</span>;
                }
            }

            // Handle \( ... \) (Inline Math - legacy)
            if (domNode.type === 'text' && domNode.data && domNode.data.includes('\\(')) {
                const parts = domNode.data.split(/\\\((.*?)\\\)/g);
                if (parts.length > 1) {
                    return (
                        <>
                            {parts.map((part, index) => {
                                if (index % 2 === 1) {
                                    return <InlineMath key={index} math={part} renderError={(error) => <span>{part}</span>} />;
                                }
                                return part;
                            })}
                        </>
                    );
                }
            }

            // Handle \[ ... \] (Block Math - legacy)
            if (domNode.type === 'text' && domNode.data && domNode.data.includes('\\[')) {
                const parts = domNode.data.split(/\\\[([\s\S]*?)\\\]/g);
                if (parts.length > 1) {
                    return (
                        <>
                            {parts.map((part, index) => {
                                if (index % 2 === 1) {
                                    return <BlockMath key={index} math={part} renderError={(error) => <div className="text-red-500 text-xs p-1 border border-red-200 bg-red-50 rounded">{error.message}</div>} />;
                                }
                                return part;
                            })}
                        </>
                    );
                }
            }

            // ============================================
            // Handle Images
            // ============================================
            if (domNode.name === 'img' && domNode.attribs && domNode.attribs.src) {
                const originalSrc = domNode.attribs.src;
                // Find corresponding local image
                let localImg = question?.content?.images?.find(img => img.original === originalSrc);

                // Also check if question.images exists directly (parsed format vs tagged format)
                if (!localImg && question?.images) {
                    localImg = question.images.find(img => img.original === originalSrc);
                }

                // If not found, try to match by filename against original, local, or filename field
                if (!localImg) {
                    const imagesList = question?.content?.images || question?.images;
                    if (imagesList) {
                        const srcFilename = originalSrc.split('/').pop();
                        localImg = imagesList.find(img => {
                            // Helper to check strict filename match (exact or preceded by /)
                            // This prevents "1.jpg" from matching "11.jpg"
                            const check = (path) => {
                                if (!path) return false;
                                return path === srcFilename || path.endsWith('/' + srcFilename);
                            };

                            return check(img.original) || check(img.local) || check(img.filename);
                        });
                    }
                }

                const finalSrc = localImg ? localImg.local : originalSrc;

                const isInline = domNode.attribs.style && domNode.attribs.style.includes('vertical-align');
                const className = isInline
                    ? "inline-block align-middle max-h-12 mx-1 rounded border border-slate-200"
                    : "block mx-auto my-4 max-h-80 rounded-lg border border-slate-200 shadow-sm";

                return (
                    <img
                        src={finalSrc}
                        alt={domNode.attribs.alt || 'Problem Image'}
                        className={className}
                    />
                );
            }
        }
    };

    try {
        return (
            <div className="text-slate-800 leading-relaxed [&>div]:my-2 [&>p]:my-2">
                {parse(processedHtml, options)}
            </div>
        );
    } catch (error) {
        console.error("RenderHTML Error:", error);
        return <div className="text-red-500 text-sm">Error rendering content</div>;
    }
};

export default RenderHTML;
