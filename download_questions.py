import os
import json
import asyncio
import aiohttp
from bs4 import BeautifulSoup
from tqdm.asyncio import tqdm

# ==========================================
# 1. CONFIGURATION
# ==========================================
BASE_DIR = "math_atlas"
RAW_DIR = os.path.join(BASE_DIR, "raw_questions")
IMAGES_DIR = os.path.join(BASE_DIR, "images")

# Wiki covers ~1985-2024. Adjust range as needed.
YEARS = range(1985, 2025)
QUESTION_INDEX = range(1, 26)
CONTEST_NAME = "amc8"

# Concurrency Limit
CONCURRENCY_LIMIT = 5

# ==========================================
# 2. HELPER FUNCTIONS
# ==========================================
async def fetch_page_content(session, year, num):
    """Scrapes the wiki, saves images locally, and prepares data."""
    url = f"https://wiki.randommath.com/{CONTEST_NAME}/{year}/problem-{num}"
    try:
        async with session.get(url, timeout=10) as resp:
            if resp.status != 200:
                print(f"❌ Failed to fetch {url}: Status {resp.status}")
                return None
            content_bytes = await resp.read()
        
        soup = BeautifulSoup(content_bytes, 'html.parser')
        content = soup.find('div', class_='contents') or soup.body
        
        # 1. Image Handling
        saved_images = []
        
        for i, img in enumerate(content.find_all('img')):
            src = img.get('src')
            if not src: 
                img.decompose()
                continue
            
            if not src.startswith('http'): src = f"https://wiki.randommath.com{src}"
            
            download_success = False
            try:
                # Download
                async with session.get(src, timeout=5) as img_resp:
                    if img_resp.status == 200:
                        img_data = await img_resp.read()
                        
                        # Save to disk
                        ext = src.split('.')[-1].split('?')[0] or 'png'
                        filename = f"{year}_{num:02d}_{i}.{ext}"
                        local_path = os.path.join(IMAGES_DIR, filename)
                        web_path = f"/images/{filename}"
                        
                        with open(local_path, "wb") as f:
                            f.write(img_data)
                        
                        # Update Metadata
                        saved_images.append({
                            "original": src,
                            "local": web_path,
                            "filename": filename # Store filename to easily read bytes later
                        })
                        
                        # Rewrite HTML src to local path
                        img['src'] = web_path
                        download_success = True
            except:
                pass
            
            if not download_success:
                img.decompose()

        # 2. Cleanup HTML
        # Remove navigation, scripts, and other non-content
        for bad in content.find_all(['nav', 'footer', 'header', 'script', 'style', 'noscript']):
            bad.decompose()

        # Remove KaTeX visual fallback (keep MathML) to avoid duplication and noise
        for katex_html in content.find_all('span', class_='katex-html'):
            katex_html.decompose()

        # Strip all attributes (classes, ids, styles, etc.) from tags to leave only structure and text
        for tag in content.find_all(True):
            if tag.name == 'img' and tag.has_attr('src'):
                src = tag['src']
                # Ensure absolute URL for matching later, unless it's already a local path
                if not src.startswith('http') and not src.startswith('/images/'): 
                    src = f"https://wiki.randommath.com{src}"
                tag.attrs = {'src': src}
            else:
                tag.attrs = {}

        return {
            "html": str(content)[:50000],
            "url": url,
            "saved_images": saved_images
        }
    except Exception as e:
        print(f"Scrape Error {year} #{num}: {e}")
        return None

async def download_question(sem, session, year, num):
    q_id = f"{year}_{CONTEST_NAME}_{num:02d}"
    file_path = os.path.join(RAW_DIR, f"{q_id}.json")
    
    if os.path.exists(file_path):
        return

    async with sem:
        raw = await fetch_page_content(session, year, num)
        if raw:
            data = {
                "id": q_id,
                "year": year,
                "number": num,
                **raw
            }
            with open(file_path, "w") as f:
                json.dump(data, f, indent=2)

async def main():
    os.makedirs(RAW_DIR, exist_ok=True)
    os.makedirs(IMAGES_DIR, exist_ok=True)
    
    print(f"🚀 Starting Download Pipeline")
    print(f"⚡ Concurrency Limit: {CONCURRENCY_LIMIT}")
    
    sem = asyncio.Semaphore(CONCURRENCY_LIMIT)
    
    async with aiohttp.ClientSession() as session:
        tasks = []
        for year in YEARS:
            for num in QUESTION_INDEX:
                tasks.append(download_question(sem, session, year, num))
        
        for f in tqdm.as_completed(tasks, desc="Downloading Questions"):
            await f
            
    print(f"✅ Download complete! Data saved to {RAW_DIR}")

if __name__ == "__main__":
    asyncio.run(main())
