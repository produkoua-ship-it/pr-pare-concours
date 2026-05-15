import json
import os
import re

def parse_opaj(text):
    chapters = []
    current_chapter = None
    current_section = None
    current_para = None
    
    lines = text.split('\n')
    for line in lines:
        line = line.strip()
        if not line: continue
        
        if re.match(r'CHAPITRE\s*[IVX]+', line):
            current_chapter = {"title": line, "sections": []}
            chapters.append(current_chapter)
            current_section = None
            current_para = None
        elif re.match(r'Section\s*\d+', line) or re.match(r'Sections\s*\d+', line):
            if current_chapter is not None:
                current_section = {"title": line, "paragraphs": []}
                current_chapter["sections"].append(current_section)
                current_para = None
        elif re.match(r'Paragraphe\s*\d+', line):
            if current_section is not None:
                current_para = {"title": line, "content": []}
                current_section["paragraphs"].append(current_para)
        else:
            if current_para is not None:
                current_para["content"].append(line)
            elif current_section is not None:
                # If no paragraph yet, add to a dummy para or section content
                if not current_section["paragraphs"]:
                    current_section["paragraphs"].append({"title": "Introduction", "content": [line]})
                else:
                    current_section["paragraphs"][-1]["content"].append(line)
            elif current_chapter is not None:
                if not current_chapter["sections"]:
                     current_chapter["sections"].append({"title": "Introduction", "paragraphs": [{"title": "", "content": [line]}]})
                else:
                     current_chapter["sections"][-1]["paragraphs"][-1]["content"].append(line)
                     
    return chapters

def main():
    input_file = "extracted_content/2026 COURS OPAJ -C ET B.txt"
    if not os.path.exists(input_file):
        print("Input file not found")
        return
        
    with open(input_file, 'r', encoding='utf-8') as f:
        text = f.read()
        
    data = parse_opaj(text)
    
    os.makedirs('src/data', exist_ok=True)
    with open('src/data/opaj.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    print("OPAJ data structured.")

if __name__ == "__main__":
    main()
