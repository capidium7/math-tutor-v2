const fs = require('fs');
const path = require('path');

// TODO: Update this URL after deploying to new domain
const BASE_URL = 'https://YOUR_NEW_DOMAIN.com';
const PUBLIC_DIR = path.join(__dirname, '../amc8_web/public');
const SITEMAP_PATH = path.join(PUBLIC_DIR, 'sitemap.xml');

// Static routes
const staticRoutes = [
    '/',
    '/map',
    '/overview',
    '/matrix',
    '/favorites'
];

async function generateSitemap() {
    console.log('Generating sitemap...');

    try {
        const categoryMapPath = path.join(PUBLIC_DIR, 'category_map.json');
        if (!fs.existsSync(categoryMapPath)) {
            console.error('Error: category_map.json not found at', categoryMapPath);
            process.exit(1);
        }

        const taxonomy = JSON.parse(fs.readFileSync(categoryMapPath, 'utf8'));
        const urls = [];

        // 1. Add Static Routes
        staticRoutes.forEach(route => {
            urls.push({ loc: `${BASE_URL}${route}`, priority: 0.8 });
        });

        // 2. Add Year Pages
        // Years are keys in taxonomy.tags that look like years
        if (taxonomy.tags) {
            Object.keys(taxonomy.tags).forEach(tag => {
                if (/^\d{4}$/.test(tag)) {
                    urls.push({ loc: `${BASE_URL}/year/${tag}`, priority: 0.9 });
                }
            });
        }

        // 3. Add Category Pages
        // Recursive function to find all categories
        const traverseCategories = (nodes) => {
            nodes.forEach(node => {
                urls.push({ loc: `${BASE_URL}/category/${node.id}`, priority: 0.7 });
                if (node.children) traverseCategories(node.children);
                if (node.tags) traverseCategories(node.tags);
            });
        };

        if (taxonomy.categories) {
            traverseCategories(taxonomy.categories);
        }

        // Generate XML
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url>
    <loc>${url.loc}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${url.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

        fs.writeFileSync(SITEMAP_PATH, xml);
        console.log(`✅ Sitemap generated at ${SITEMAP_PATH} with ${urls.length} URLs.`);

    } catch (error) {
        console.error('Failed to generate sitemap:', error);
    }
}

generateSitemap();
