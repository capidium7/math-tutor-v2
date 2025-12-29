#!/usr/bin/env python3
"""
Test the pipeline end-to-end with 2024 questions only.
"""

import os
import sys
import asyncio
from parse_questions import parse_question, PARSED_DIR, BASE_DIR, CONCURRENCY_LIMIT
from tag_questions import categorize_question, TAGGED_DIR
import build_category_index
from tqdm.asyncio import tqdm

async def test_pipeline():
    """Run pipeline for 2024 questions only."""
    
    # Create directories
    os.makedirs(PARSED_DIR, exist_ok=True)
    os.makedirs(TAGGED_DIR, exist_ok=True)
    
    # Get 2024 raw files
    raw_dir = os.path.join(BASE_DIR, "raw_questions")
    raw_files = [
        os.path.join(raw_dir, f) 
        for f in os.listdir(raw_dir) 
        if f.startswith("2024_") and f.endswith(".json")
    ]
    
    print(f"🚀 Testing pipeline with {len(raw_files)} questions from 2024\n")
    
    # Stage 1: Parse
    print("📝 Stage 1: Parsing questions...")
    parse_progress = os.path.join(BASE_DIR, "test_parse_progress.txt")
    
    sem = asyncio.Semaphore(CONCURRENCY_LIMIT)
    parse_tasks = [parse_question(sem, f, parse_progress) for f in raw_files]
    
    parse_results = {'success': 0, 'failed': 0, 'skipped': 0}
    for f in tqdm.as_completed(parse_tasks, desc="Parsing", total=len(parse_tasks)):
        result = await f
        if result:
            parse_results[result['status']] += 1
    
    print(f"   ✅ Success: {parse_results['success']}, ⏭️  Skipped: {parse_results['skipped']}, ❌ Failed: {parse_results['failed']}\n")
    
    # Stage 2: Tag
    print("🏷️  Stage 2: Tagging questions...")
    tag_progress = os.path.join(BASE_DIR, "test_tag_progress.txt")
    
    parsed_files = [
        os.path.join(PARSED_DIR, f)
        for f in os.listdir(PARSED_DIR)
        if f.startswith("2024_") and f.endswith(".json")
    ]
    
    tag_tasks = [categorize_question(sem, f, tag_progress) for f in parsed_files]
    
    tag_results = {'success': 0, 'failed': 0, 'skipped': 0}
    for f in tqdm.as_completed(tag_tasks, desc="Tagging", total=len(tag_tasks)):
        result = await f
        if result:
            tag_results[result['status']] += 1
    
    print(f"   ✅ Success: {tag_results['success']}, ⏭️  Skipped: {tag_results['skipped']}, ❌ Failed: {tag_results['failed']}\n")
    
    # Stage 3: Build index
    print("📦 Stage 3: Building category index...")
    build_category_index.build_index()
    print("   ✅ Category index built\n")
    
    # Stage 4: Copy to web
    print("🌐 Stage 4: Copying to web UI...")
    import shutil
    
    web_questions = "amc8_web/public/questions"
    os.makedirs(web_questions, exist_ok=True)
    
    # Copy 2024 tagged questions
    copied = 0
    for f in os.listdir(TAGGED_DIR):
        if f.startswith("2024_") and f.endswith(".json"):
            src = os.path.join(TAGGED_DIR, f)
            dst = os.path.join(web_questions, f)
            shutil.copy2(src, dst)
            copied += 1
    
    # Copy category map
    category_map = os.path.join(BASE_DIR, "category_map.json")
    if os.path.exists(category_map):
        shutil.copy2(category_map, "amc8_web/public/category_map.json")
    
    print(f"   ✅ Copied {copied} questions to web UI\n")
    
    # Summary
    print("=" * 50)
    print("✅ Pipeline test complete!")
    print(f"   Parsed: {parse_results['success']}/{len(raw_files)}")
    print(f"   Tagged: {tag_results['success']}/{len(parsed_files)}")
    print(f"   Web UI: {copied} questions")
    print("=" * 50)
    
    # Cleanup test progress files
    if os.path.exists(parse_progress):
        os.remove(parse_progress)
    if os.path.exists(tag_progress):
        os.remove(tag_progress)

if __name__ == "__main__":
    asyncio.run(test_pipeline())
