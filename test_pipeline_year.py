import asyncio
import os
import glob
from parse_questions import parse_question, PARSED_DIR, BASE_DIR
from prepare_debug_data import prepare_debug_data

# Configuration
YEARS_TO_PROCESS = [2024, 2022]
RAW_DIR = os.path.join(BASE_DIR, "raw_questions")
PROGRESS_FILE = os.path.join(BASE_DIR, "parsing_progress.txt")

async def process_years():
    print(f"🚀 Starting Pipeline Test for Years {YEARS_TO_PROCESS}")
    
    # Ensure output directory exists
    os.makedirs(PARSED_DIR, exist_ok=True)
    
    sem = asyncio.Semaphore(2) # Concurrency limit
    
    for year in YEARS_TO_PROCESS:
        print(f"\n📅 Processing Year {year}...")
        
        # 1. Identify files
        pattern = os.path.join(RAW_DIR, f"{year}_amc8_*.json")
        files = glob.glob(pattern)
        files.sort()
        
        if not files:
            print(f"❌ No raw files found for year {year}")
            continue

        print(f"   📂 Found {len(files)} raw questions for {year}")
        
        # 3. Parse questions
        tasks = []
        for raw_file in files:
            tasks.append(parse_question(sem, raw_file, PROGRESS_FILE))
        
        print(f"   ⏳ Parsing {len(tasks)} questions for {year}...")
        results = await asyncio.gather(*tasks)
        
        success_count = sum(1 for r in results if r and r['status'] == 'success')
        skipped_count = sum(1 for r in results if r and r['status'] == 'skipped')
        failed_count = sum(1 for r in results if r and r['status'] == 'failed')
        
        print(f"   📊 Results for {year}:")
        print(f"      ✅ Success: {success_count}")
        print(f"      ⏭️  Skipped: {skipped_count}")
        print(f"      ❌ Failed:  {failed_count}")
    
    # 4. Prepare Debug Data
    print("\n📦 Running prepare_debug_data...")
    prepare_debug_data()
    
    print("\n🎉 Pipeline Test Complete!")
    print(f"👉 Go to http://localhost:5173/#/debug to view the results.")

if __name__ == "__main__":
    asyncio.run(process_years())
