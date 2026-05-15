import json
import os
import re

def parse_french(text):
    parties = []
    current_partie = None
    current_lecon = None
    
    lines = text.split('\n')
    for line in lines:
        line = line.strip()
        if not line: continue
        
        if re.search(r'PARTIE\s*\d+', line):
            current_partie = {"title": line, "lecons": []}
            parties.append(current_partie)
            current_lecon = None
        elif re.search(r'Leçon\s*\d+', line):
            if current_partie is not None:
                current_lecon = {"title": line, "content": []}
                current_partie["lecons"].append(current_lecon)
        else:
            if current_lecon is not None:
                current_lecon["content"].append(line)
            elif current_partie is not None:
                if not current_partie["lecons"]:
                    current_partie["lecons"].append({"title": "Introduction", "content": [line]})
                else:
                    current_partie["lecons"][-1]["content"].append(line)
                     
    return parties

def main():
    input_file = "extracted_content/2026 COURS MISE AU NET (FRANCAIS).txt"
    if not os.path.exists(input_file):
        print("Input file not found")
        return
        
    with open(input_file, 'r', encoding='utf-8') as f:
        text = f.read()
        
    data = parse_french(text)
    
    os.makedirs('src/data', exist_ok=True)
    with open('src/data/french.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    print("French data structured.")

if __name__ == "__main__":
    main()
