import json
import re

def fix_spacing(text):
    """Add spaces between stuck-together words from PDF extraction."""
    if not text or len(text) < 3:
        return text
    
    # Remove page markers like "Page|3", "Page|15"
    text = re.sub(r'Page\|\d+', '', text)
    # Remove page numbers like "4/58", "15/58"
    text = re.sub(r'^\d+/\d+', '', text)
    # Remove dotted lines (table of contents)
    text = re.sub(r'\.{5,}\d*', '', text)
    
    result = []
    i = 0
    while i < len(text):
        c = text[i]
        result.append(c)
        
        if i + 1 < len(text):
            next_c = text[i + 1]
            
            # Add space: lowercase followed by UPPERCASE (new word)
            # e.g., "politiqueAdministrative" -> "politique Administrative"
            if c.islower() and next_c.isupper():
                result.append(' ')
            
            # Add space: letter followed by digit or digit followed by letter
            # But not for common patterns like "l'" or "d'"
            
            # Add space: period/comma followed by uppercase (new sentence)
            elif c in '.;:!?' and next_c.isupper():
                result.append(' ')
            
            # Add space: closing paren followed by letter
            elif c == ')' and next_c.isalpha():
                result.append(' ')
            
            # Add space: letter followed by opening paren
            elif c.isalpha() and next_c == '(':
                result.append(' ')
            
            # Add space after comma if followed by letter
            elif c == ',' and next_c.isalpha():
                result.append(' ')
            
            # Add space: digit followed by uppercase letter (like "2016Le")
            elif c.isdigit() and next_c.isupper():
                result.append(' ')
                
            # Common stuck patterns
            elif c == "'" and next_c.islower() and i > 0 and text[i-1].islower():
                pass  # Keep as-is for l', d', etc.
        
        i += 1
    
    text = ''.join(result)
    
    # Fix common stuck patterns with regex
    patterns = [
        (r"del'", "de l'"),
        (r"àl'", "à l'"),
        (r"qu'il", "qu'il"),
        (r"del'", "de l'"),
        (r"àla", "à la"),
        (r"duParlement", "du Parlement"),
        (r"leParlement", "le Parlement"),
        (r"lePrésident", "le Président"),
        (r"duPrésident", "du Président"),
        (r"laRépublique", "la République"),
        (r"delaRépublique", "de la République"),
        (r"enCôted'Ivoire", "en Côte d'Ivoire"),
        (r"EnCôted'Ivoire", "En Côte d'Ivoire"),
        (r"l'État", "l'État"),
        (r"l'Assemblée", "l'Assemblée"),
        (r"l'organisation", "l'organisation"),
        (r"Nationale", "Nationale"),
    ]
    
    for old, new in patterns:
        text = text.replace(old, new)
    
    # Clean up multiple spaces
    text = re.sub(r' {2,}', ' ', text)
    text = text.strip()
    
    return text

def process_json_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    if filepath.endswith('opaj.json'):
        for chapter in data:
            chapter['title'] = fix_spacing(chapter['title'])
            for section in chapter['sections']:
                section['title'] = fix_spacing(section['title'])
                for para in section['paragraphs']:
                    para['title'] = fix_spacing(para['title'])
                    para['content'] = [fix_spacing(line) for line in para['content'] if fix_spacing(line)]
    
    elif filepath.endswith('french.json'):
        for partie in data:
            partie['title'] = fix_spacing(partie['title'])
            for lecon in partie['lecons']:
                lecon['title'] = fix_spacing(lecon['title'])
                lecon['content'] = [fix_spacing(line) for line in lecon['content'] if fix_spacing(line)]
    
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    
    print(f"Fixed spacing in {filepath}")

process_json_file('src/data/opaj.json')
process_json_file('src/data/french.json')
print("Done! All content has been re-spaced.")
