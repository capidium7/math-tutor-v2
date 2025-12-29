#!/bin/bash

# Log file
LOG_FILE="pipeline_log.txt"

echo "🚀 Starting Incremental Data Pipeline at $(date)" > $LOG_FILE

# 1. Parse Questions
echo "----------------------------------------" >> $LOG_FILE
echo "📦 Step 1: Parsing Questions..." >> $LOG_FILE
python3 parse_questions.py >> $LOG_FILE 2>&1

if [ $? -ne 0 ]; then
    echo "❌ Parsing failed! Check log." >> $LOG_FILE
    exit 1
fi

# 2. Tag Questions
echo "----------------------------------------" >> $LOG_FILE
echo "🏷️ Step 2: Tagging Questions..." >> $LOG_FILE
python3 tag_questions.py >> $LOG_FILE 2>&1

if [ $? -ne 0 ]; then
    echo "❌ Tagging failed! Check log." >> $LOG_FILE
    exit 1
fi

# 3. Deploy to Web
echo "----------------------------------------" >> $LOG_FILE
echo "🚀 Step 3: Deploying to Web..." >> $LOG_FILE
python3 copy_to_web.py >> $LOG_FILE 2>&1

echo "----------------------------------------" >> $LOG_FILE
echo "✅ Pipeline Complete at $(date)" >> $LOG_FILE
