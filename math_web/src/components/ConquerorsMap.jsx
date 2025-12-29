import React, { useContext, useMemo, useState, useEffect } from 'react';
import { UserDataContext } from '../contexts/UserDataContext';
import { useNavigate } from 'react-router-dom';
import { Crown } from 'lucide-react';
import clsx from 'clsx';

const MAP_WIDTH = 120;
const MAP_HEIGHT = 80;
const CELL_SIZE = 8;

const ConquerorsMap = ({ taxonomy }) => {
    const { data } = useContext(UserDataContext);
    const navigate = useNavigate();
    const [mapData, setMapData] = useState(null);
    const [hoveredRegion, setHoveredRegion] = useState(null);

    // Map Generation Logic (Same as before but refined for organic shapes)
    useEffect(() => {
        if (!taxonomy?.categories) return;

        const generate = () => {
            const grid = Array(MAP_HEIGHT).fill(null).map(() => Array(MAP_WIDTH).fill(null));
            const regions = {};

            // 1. Place Continent Centers Randomly (Mitchell's Best Candidate)
            const centers = [];
            for (let i = 0; i < taxonomy.categories.length; i++) {
                let bestX = 0, bestY = 0, maxMinDist = -1;
                // Try candidates to find furthest from existing
                for (let j = 0; j < 30; j++) {
                    const cx = Math.floor(Math.random() * (MAP_WIDTH * 0.8)) + MAP_WIDTH * 0.1;
                    const cy = Math.floor(Math.random() * (MAP_HEIGHT * 0.8)) + MAP_HEIGHT * 0.1;
                    let minDist = Infinity;
                    if (centers.length === 0) minDist = 1000; // First one
                    else {
                        centers.forEach(c => {
                            const d = Math.sqrt((cx - c.x) ** 2 + (cy - c.y) ** 2);
                            if (d < minDist) minDist = d;
                        });
                    }

                    if (minDist > maxMinDist) {
                        maxMinDist = minDist;
                        bestX = cx;
                        bestY = cy;
                    }
                }
                centers.push({ x: bestX, y: bestY });
            }

            const continents = taxonomy.categories.map((cat, idx) => {
                const tags = (cat.tags || []).filter(t => (t.questions?.length || 0) > 0);
                return {
                    id: cat.id,
                    name: cat.name,
                    tags: tags,
                    centerX: centers[idx].x,
                    centerY: centers[idx].y
                };
            });

            // Calculate Total Problems for scaling
            let totalProblems = 0;
            continents.forEach(c => c.tags.forEach(t => totalProblems += (t.questions?.length || 0)));
            const TOTAL_MAP_AREA = MAP_WIDTH * MAP_HEIGHT * 0.90; // 90% fill

            const queue = [];

            continents.forEach(cont => {
                cont.tags.forEach(tag => {
                    const angle = Math.random() * 2 * Math.PI;
                    const dist = Math.random() * 12;
                    const rX = Math.floor(cont.centerX + Math.cos(angle) * dist * 1.5);
                    const rY = Math.floor(cont.centerY + Math.sin(angle) * dist);

                    const x = Math.max(0, Math.min(MAP_WIDTH - 1, rX));
                    const y = Math.max(0, Math.min(MAP_HEIGHT - 1, rY));

                    const qs = tag.questions || [];
                    let m = 0, r = 0, w = 0;
                    qs.forEach(q => {
                        if (data.status[q.id] === 'Mastered') m++;
                        else if (data.status[q.id] === 'Resolved') r++;
                        else if (data.status[q.id] === 'Got It Wrong') w++;
                    });

                    const regionId = tag.name;
                    // Calculate Target Area
                    const targetArea = Math.max(60, Math.floor((qs.length / totalProblems) * TOTAL_MAP_AREA));

                    regions[regionId] = {
                        id: regionId,
                        name: tag.name,
                        category: cont.name,
                        total: qs.length,
                        mastered: m,
                        resolved: r,
                        wrong: w,
                        fill: '#d1d5db',
                        cells: [],
                        targetArea: targetArea,
                        currentArea: 0,
                        seedX: x,
                        seedY: y
                    };

                    // Strict Color Logic based on User Request
                    // Priority: Wrong > Mastered > Resolved > Unexplored
                    if (w > 0) {
                        // Any wrong answers -> Red (Danger)
                        regions[regionId].fill = '#dc2626'; // Red-600
                    } else if (qs.length > 0 && m === qs.length) {
                        regions[regionId].fill = '#16a34a'; // Green-600 (App's Mastered Color)
                    } else if (qs.length > 0 && (m + r) === qs.length) {
                        regions[regionId].fill = '#eab308'; // Yellow-500 (App's Resolved Color)
                    } else {
                        // Any untested questions -> Unexplored (Slate-300)
                        // User Request: "color stay as 'unexplored' for country that has at least one question still untested"
                        regions[regionId].fill = '#cbd5e1';
                    }

                    queue.push({ x, y, regionId, score: 0 });
                    if (!grid[y][x]) {
                        grid[y][x] = { regionId, dist: 0 };
                        regions[regionId].currentArea++;
                    }
                });
            });

            // Sort queue initially? Not strictly needed as all start at 0

            while (queue.length > 0) {
                // Sort by score (Euclidean distance from seed) to ensure circular growth
                // Optimization: Only sort occasionally or use buckets?
                // For this grid size, simple sort is fast enough.
                queue.sort((a, b) => a.score - b.score);

                const { x, y, regionId } = queue.shift();
                const region = regions[regionId];

                // Stop if target size reached
                if (region.currentArea >= region.targetArea) continue;

                const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
                // Randomize dirs slightly to avoid diamond artifacts
                dirs.sort(() => Math.random() - 0.5);

                for (const [dx, dy] of dirs) {
                    const nx = x + dx;
                    const ny = y + dy;

                    if (nx >= 0 && nx < MAP_WIDTH && ny >= 0 && ny < MAP_HEIGHT) {
                        if (!grid[ny][nx]) {
                            // Simple Noise Function for organic shapes
                            const noise = (x, y) => Math.sin(x * 0.15) * Math.cos(y * 0.15) * 4 + Math.sin(x * 0.3 + y * 0.2) * 2;

                            // Check Water Separation (Voronoi Borders) with Noise
                            // Warp the cell position for distance check to create jagged coastlines
                            const wx = nx + noise(nx, ny);
                            const wy = ny + noise(ny, nx);

                            const dists = continents.map(c => Math.sqrt((wx - c.centerX) ** 2 + (wy - c.centerY) ** 2));
                            dists.sort((a, b) => a - b);

                            // Water channel width with randomness (Widened)
                            if (dists[1] - dists[0] < 4 + Math.random() * 2) continue;

                            // Calculate Euclidean Score with Noise
                            // This makes the growth front wobbly instead of a perfect circle
                            const dist = Math.sqrt((nx - region.seedX) ** 2 + (ny - region.seedY) ** 2);
                            const score = dist + noise(nx, ny) * 2 + Math.random() * 3;

                            grid[ny][nx] = { regionId, dist: dist };
                            region.currentArea++;
                            queue.push({ x: nx, y: ny, regionId, score: score });
                        }
                    }
                }
            }

            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    if (grid[y][x]) {
                        regions[grid[y][x].regionId].cells.push({ x, y });
                    }
                }
            }

            setMapData({ grid, regions });
        };

        generate();
    }, [taxonomy, data.status]);

    // Generate SVG Paths for Borders
    const regionPaths = useMemo(() => {
        if (!mapData) return [];

        return Object.values(mapData.regions).map(region => {
            if (region.cells.length === 0) return null;

            // Calculate Outline
            const edges = [];
            const cellSet = new Set(region.cells.map(c => `${c.x},${c.y}`));

            region.cells.forEach(cell => {
                const { x, y } = cell;
                if (!cellSet.has(`${x},${y - 1}`)) edges.push(`M ${x * CELL_SIZE} ${y * CELL_SIZE} L ${(x + 1) * CELL_SIZE} ${y * CELL_SIZE}`); // Top
                if (!cellSet.has(`${x},${y + 1}`)) edges.push(`M ${x * CELL_SIZE} ${(y + 1) * CELL_SIZE} L ${(x + 1) * CELL_SIZE} ${(y + 1) * CELL_SIZE}`); // Bottom
                if (!cellSet.has(`${x - 1},${y}`)) edges.push(`M ${x * CELL_SIZE} ${y * CELL_SIZE} L ${x * CELL_SIZE} ${(y + 1) * CELL_SIZE}`); // Left
                if (!cellSet.has(`${x + 1},${y}`)) edges.push(`M ${(x + 1) * CELL_SIZE} ${y * CELL_SIZE} L ${(x + 1) * CELL_SIZE} ${(y + 1) * CELL_SIZE}`); // Right
            });

            // Calculate Centroid for Label
            const xs = region.cells.map(c => c.x);
            const ys = region.cells.map(c => c.y);
            const cx = (Math.min(...xs) + Math.max(...xs)) / 2 * CELL_SIZE + CELL_SIZE / 2;
            const cy = (Math.min(...ys) + Math.max(...ys)) / 2 * CELL_SIZE + CELL_SIZE / 2;

            return {
                ...region,
                borderPath: edges.join(' '),
                cx, cy
            };
        }).filter(Boolean);
    }, [mapData]);

    if (!mapData) return <div className="p-8 text-center font-serif text-slate-600 italic">Unrolling the scrolls...</div>;

    return (
        <div className="p-8 min-h-screen flex flex-col items-center" style={{ backgroundColor: '#f4e4bc', color: '#4a3b2a' }}>
            <div className="mb-6 w-full max-w-5xl flex justify-between items-end border-b-2 border-[#4a3b2a] pb-4">
                <div>
                    <h1 className="text-4xl font-bold flex items-center gap-3 mb-1" style={{ fontFamily: 'serif' }}>
                        <Crown size={36} className="text-[#8b0000]" />
                        The Known World
                    </h1>
                    <p className="text-[#6b5a45] italic font-serif">A cartography of mathematical conquest</p>
                </div>
                <div className="flex gap-6 text-sm font-serif font-bold">
                    <div className="flex items-center gap-2"><span className="w-4 h-4 bg-[#16a34a] border border-[#4a3b2a] block"></span>Mastered</div>
                    <div className="flex items-center gap-2"><span className="w-4 h-4 bg-[#eab308] border border-[#4a3b2a] block"></span>Resolved</div>
                    <div className="flex items-center gap-2"><span className="w-4 h-4 bg-[#dc2626] border border-[#4a3b2a] block"></span>Got It Wrong</div>
                    <div className="flex items-center gap-2"><span className="w-4 h-4 bg-[#cbd5e1] border border-[#4a3b2a] block"></span>Unexplored</div>
                </div>
            </div>

            <div className="relative p-8 rounded-lg shadow-2xl overflow-hidden select-none"
                style={{
                    backgroundColor: '#e8d7b5',
                    boxShadow: '0 0 50px rgba(0,0,0,0.3) inset',
                    border: '8px solid #4a3b2a'
                }}>

                {/* Parchment Texture Overlay */}
                <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/aged-paper.png")' }}></div>

                <svg
                    width={MAP_WIDTH * CELL_SIZE}
                    height={MAP_HEIGHT * CELL_SIZE}
                    viewBox={`0 0 ${MAP_WIDTH * CELL_SIZE} ${MAP_HEIGHT * CELL_SIZE}`}
                >
                    <defs>
                        <filter id="paper-texture">
                            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="5" result="noise" />
                            <feDiffuseLighting in="noise" lightingColor="#f4e4bc" surfaceScale="2">
                                <feDistantLight azimuth="45" elevation="60" />
                            </feDiffuseLighting>
                        </filter>
                    </defs>

                    {/* Render Regions */}
                    {regionPaths.map(region => (
                        <g
                            key={region.id}
                            onClick={() => navigate(`/tag/${encodeURIComponent(region.name)}`)}
                            onMouseEnter={() => setHoveredRegion(region.id)}
                            onMouseLeave={() => setHoveredRegion(null)}
                            className="cursor-pointer transition-all duration-300"
                            style={{
                                opacity: hoveredRegion && hoveredRegion !== region.id ? 0.4 : 1,
                                filter: hoveredRegion === region.id ? 'brightness(1.1) drop-shadow(0 0 8px rgba(0,0,0,0.3))' : 'none'
                            }}
                        >
                            {/* Fill */}
                            {region.cells.map((cell, i) => (
                                <rect
                                    key={i}
                                    x={cell.x * CELL_SIZE}
                                    y={cell.y * CELL_SIZE}
                                    width={CELL_SIZE}
                                    height={CELL_SIZE}
                                    fill={region.fill}
                                    stroke="none"
                                />
                            ))}

                            {/* Border */}
                            <path
                                d={region.borderPath}
                                fill="none"
                                stroke="#4a3b2a"
                                strokeWidth={hoveredRegion === region.id ? "2.5" : "1.5"}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </g>
                    ))}

                    {/* Render Labels Layer (On Top) */}
                    {regionPaths.map(region => {
                        if (region.cells.length <= 5) return null;
                        const isHovered = hoveredRegion === region.id;

                        return (
                            <g
                                key={`label-${region.id}`}
                                pointerEvents="none"
                                style={{
                                    transform: `translate(${region.cx}px, ${region.cy}px) ${isHovered ? 'scale(1.5)' : 'scale(1)'}`,
                                    transition: 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
                                }}
                            >
                                <text
                                    textAnchor="middle"
                                    dominantBaseline="middle"
                                    className={clsx(
                                        "font-serif font-bold uppercase tracking-widest transition-colors duration-300",
                                        isHovered ? "fill-[#8b0000]" : "fill-[#2c241b] opacity-70"
                                    )}
                                    style={{
                                        fontSize: isHovered ? '10px' : '8px',
                                        textShadow: isHovered ? '0px 0px 10px #f4e4bc, 0px 0px 4px #f4e4bc' : '0px 0px 2px #e8d7b5'
                                    }}
                                >
                                    {region.name}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            </div>

            <div className="mt-6 text-[#6b5a45] font-serif italic text-sm">
                "Knowledge is the sword that conquers the unknown."
            </div>
        </div>
    );
};

export default ConquerorsMap;
