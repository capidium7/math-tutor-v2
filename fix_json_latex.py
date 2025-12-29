import json
import re
import sys
import os

def fix_latex_in_json_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()

    original_content = content

    # Fix \t (tab) vs \times, \to, \tan, \tau, \theta, etc.
    # Look for \t followed by a letter
    content = re.sub(r'(?<!\\)\\t(?=[a-zA-Z])', r'\\\\t', content)

    # Fix \f (formfeed) vs \frac, \forall
    content = re.sub(r'(?<!\\)\\f(?=[a-zA-Z])', r'\\\\f', content)

    # Fix \b (backspace) vs \beta, \bar
    content = re.sub(r'(?<!\\)\\b(?=[a-zA-Z])', r'\\\\b', content)

    # Fix \r (return) vs \rho, \right
    content = re.sub(r'(?<!\\)\\r(?=[a-zA-Z])', r'\\\\r', content)

    # Fix \n (newline) vs \nu, \neg, \neq
    # Newlines usually followed by space, quote, or nothing. 
    # LaTeX \n commands followed by letters.
    content = re.sub(r'(?<!\\)\\n(?=[a-zA-Z])', r'\\\\n', content)

    # Fix other invalid escapes (anything not ", \, /, b, f, n, r, t, u)
    # This covers \alpha, \cdot, \sum, etc.
    # JSON allows: \" \\ \/ \b \f \n \r \t \uXXXX
    # We want to escape \ followed by anything else
    
    def replace_invalid_escape(match):
        char = match.group(1)
        # If it's a valid JSON escape char, don't touch it (handled above or is valid)
        if char in '"\\/bfnrtu':
            return match.group(0)
        return '\\\\' + char

    content = re.sub(r'(?<!\\)\\([a-zA-Z])', replace_invalid_escape, content)

    if content != original_content:
        print(f"Fixed issues in {filepath}")
        with open(filepath, 'w') as f:
            f.write(content)
        return True
    return False

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python fix_json_latex.py <file_pattern>")
        sys.exit(1)
    
    import glob
    files = glob.glob(sys.argv[1])
    for file in files:
        fix_latex_in_json_file(file)
