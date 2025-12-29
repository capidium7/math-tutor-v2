import asyncio
import os
import glob
from parse_questions import parse_question
from prepare_debug_data import prepare_debug_data

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
RAW_DIR = os.path.join(BASE_DIR, "amc8_atlas", "raw_questions")
PARSED_DIR = os.path.join(BASE_DIR, "amc8_atlas", "parsed_questions")
PROGRESS_FILE = os.path.join(BASE_DIR, "amc8_atlas", "parsing_progress.txt")

async def run_full_pipeline():
    print("🚀 Starting Full Pipeline Run (All Years)")
    
    # 1. Identify all years
    files = glob.glob(os.path.join(RAW_DIR, "*_amc8_*.json"))
    years = sorted(list(set([os.path.basename(f).split('_')[0] for f in files])), reverse=True)
    
    # Process all years found
    target_years = years
    print(f"📅 Processing all {len(target_years)} years: {target_years}")
    
    # 2. Incremental Mode (Preserve Progress)
    print("🔄 Running in Incremental Mode (Skipping existing parsed files)")
    
    os.makedirs(PARSED_DIR, exist_ok=True)
    
    # 3. Process filtered files
    all_files = [f for f in files if os.path.basename(f).split('_')[0] in target_years]
    # Sort files (descending year, then number)
    all_files.sort(key=lambda x: os.path.basename(x), reverse=True)
    
    total_files = len(all_files)
    print(f"📂 Total questions to parse (Latest 10 Years): {total_files}")
    
    sem = asyncio.Semaphore(1) # Single thread to avoid rate limits
    
    tasks = []
    for raw_file in all_files:
        tasks.append(parse_question(sem, raw_file, PROGRESS_FILE))
        
    print("⏳ Parsing started...")
    results = await asyncio.gather(*tasks)
    
    success = sum(1 for r in results if r and r['status'] == 'success')
    failed = sum(1 for r in results if r and r['status'] == 'failed')
    skipped = sum(1 for r in results if r and r['status'] == 'skipped')
    
    print(f"\n📊 Final Results:")
    print(f"   ✅ Success: {success}")
    print(f"   ❌ Failed:  {failed}")
    print(f"   ⏭️  Skipped: {skipped}")
    
    # 4. Update Debug Data
    print("\n📦 Updating Debug Data...")
    prepare_debug_data()
    
    print("\n🎉 Full Run Complete!")

if __name__ == "__main__":
    asyncio.run(run_full_pipeline())
