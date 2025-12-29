import os
import time
from datetime import datetime

BASE_DIR = "amc8_atlas"
RAW_DIR = os.path.join(BASE_DIR, "raw_questions")
PARSING_PROGRESS = os.path.join(BASE_DIR, "parsing_progress.txt")
TAGGING_PROGRESS = os.path.join(BASE_DIR, "tagging_progress.txt")

def count_lines(filepath):
    if not os.path.exists(filepath):
        return 0
    with open(filepath, 'r') as f:
        return sum(1 for line in f if line.strip())

def count_files(directory):
    if not os.path.exists(directory):
        return 0
    return len([f for f in os.listdir(directory) if f.endswith('.json')])

def get_mod_time(filepath):
    if not os.path.exists(filepath):
        return "N/A"
    return datetime.fromtimestamp(os.path.getmtime(filepath)).strftime('%H:%M:%S')

def get_latest_id(filepath):
    if not os.path.exists(filepath):
        return "-"
    try:
        with open(filepath, 'r') as f:
            lines = [l.strip() for l in f if l.strip()]
            if not lines:
                return "-"
            last_id = lines[-1]
            # Format: YYYY_amc8_NN
            parts = last_id.split('_')
            if len(parts) >= 3:
                return f"{parts[0]} #{parts[2]}"
            return last_id
    except:
        return "-"

def main():
    print("="*80)
    print(" 🚀 PIPELINE STATUS MONITOR (Ctrl+C to stop)")
    print("="*80)
    print(f"{'TIMESTAMP':<10} | {'RAW':<6} | {'PARSED':<8} | {'LATEST PARSED':<15} | {'TAGGED':<8} | {'LATEST TAGGED':<15}")
    print("-" * 80)
    
    last_parsed_count = -1
    last_tagged_count = -1
    
    try:
        while True:
            total_raw = count_files(RAW_DIR)
            parsed_count = count_lines(PARSING_PROGRESS)
            tagged_count = count_lines(TAGGING_PROGRESS)
            
            latest_parsed = get_latest_id(PARSING_PROGRESS)
            latest_tagged = get_latest_id(TAGGING_PROGRESS)
            
            # Only print if something changed or it's the first run
            if parsed_count != last_parsed_count or tagged_count != last_tagged_count:
                timestamp = datetime.now().strftime('%H:%M:%S')
                print(f"{timestamp:<10} | {total_raw:<6} | {parsed_count:<8} | {latest_parsed:<15} | {tagged_count:<8} | {latest_tagged:<15}")
                
                last_parsed_count = parsed_count
                last_tagged_count = tagged_count
            
            time.sleep(2)
    except KeyboardInterrupt:
        print("\nStopped.")

if __name__ == "__main__":
    main()
