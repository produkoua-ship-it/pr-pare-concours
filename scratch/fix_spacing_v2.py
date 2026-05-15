import json
import re

# French word list - common words that help split stuck text
COMMON_WORDS = {
    # Articles & déterminants
    "le", "la", "les", "un", "une", "des", "du", "au", "aux", "ce", "ces", "cet", "cette",
    "mon", "ton", "son", "ma", "ta", "sa", "nos", "vos", "mes", "tes", "ses", "leur", "leurs",
    # Prépositions
    "de", "à", "en", "dans", "sur", "sous", "par", "pour", "avec", "sans", "entre", "vers",
    "chez", "contre", "depuis", "pendant", "après", "avant", "selon", "dès",
    # Conjonctions
    "et", "ou", "mais", "donc", "car", "ni", "que", "qui", "dont", "où", "si", "comme",
    "quand", "lorsque", "puisque", "parce", "afin",
    # Pronoms
    "il", "elle", "ils", "elles", "on", "nous", "vous", "je", "tu", "se", "lui",
    "celui", "celle", "ceux", "celles",
    # Verbes courants
    "est", "sont", "a", "ont", "fait", "peut", "doit", "être", "avoir", "faire",
    "constitue", "comprend", "dispose", "assure", "exerce", "nomme", "prend",
    "permet", "garantit", "détermine", "établit", "fixe", "précise", "définit",
    "désigne", "organise", "représente", "dirige", "préside", "élit", "vote",
    # Mots spécifiques au cours
    "État", "loi", "droit", "pouvoir", "conseil", "cour", "tribunal",
    "président", "ministre", "premier", "national", "assemblée", "sénat",
    "république", "constitution", "gouvernement", "administration",
    "politique", "judiciaire", "administrative", "juridique",
    "territoire", "population", "souveraineté", "nation",
}

def smart_fix_spacing(text):
    if not text or len(text) < 3:
        return text
    
    # Remove page markers
    text = re.sub(r'Page\|\d+', ' ', text)
    text = re.sub(r'^\d+/\d+\s*', '', text)
    text = re.sub(r'\.{4,}\d*', '', text)
    
    # Strategy: Insert spaces before uppercase letters when preceded by lowercase
    # This catches 90% of cases
    text = re.sub(r'([a-zàâäéèêëïîôùûüÿç])([A-ZÀÂÄÉÈÊËÏÎÔÙÛÜŸÇ])', r'\1 \2', text)
    
    # Insert space after common punctuation when followed by a letter
    text = re.sub(r'([.!?;:,])([A-Za-zÀ-ÿ])', r'\1 \2', text)
    
    # Fix apostrophe words: "del'" -> "de l'", "àl'" -> "à l'"
    text = re.sub(r"\bdel'", "de l'", text)
    text = re.sub(r"\bàl'", "à l'", text)
    text = re.sub(r"\bqu'", "qu'", text)
    text = re.sub(r"\bjusqu'", "jusqu'", text)
    text = re.sub(r"\blorsqu'", "lorsqu'", text)
    text = re.sub(r"\bpuisqu'", "puisqu'", text)
    text = re.sub(r"\bn'", "n'", text)
    text = re.sub(r"\bd'", "d'", text)
    text = re.sub(r"\bl'", "l'", text)
    text = re.sub(r"\bs'", "s'", text)
    text = re.sub(r"\bc'", "c'", text)
    
    # Now use a more aggressive approach: try to split words that are still stuck
    # Pattern: lowercase chars stuck together without space where we know there should be one
    # e.g., "lesocle" -> "le socle", "dupouvoir" -> "du pouvoir"
    
    # Split after short common words stuck to other words
    for word in sorted(COMMON_WORDS, key=len, reverse=True):
        if len(word) >= 2:
            # Pattern: word stuck at beginning "lesinstitutions" -> "les institutions"  
            pattern = re.compile(r'\b(' + re.escape(word) + r')([a-zàâäéèêëïîôùûüÿç])', re.IGNORECASE)
            text = pattern.sub(r'\1 \2', text)
            
            # Pattern: word stuck at end "institutionspolitiques" -> "institutions politiques"
            pattern2 = re.compile(r'([a-zàâäéèêëïîôùûüÿç])(' + re.escape(word) + r')\b', re.IGNORECASE)
            # Only for prepositions and articles (short words)
            if len(word) <= 4:
                text = pattern2.sub(r'\1 \2', text)
    
    # Clean multiple spaces
    text = re.sub(r' {2,}', ' ', text)
    text = text.strip()
    
    return text


def process_json(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    if filepath.endswith('opaj.json'):
        for chapter in data:
            chapter['title'] = smart_fix_spacing(chapter['title'])
            for section in chapter['sections']:
                section['title'] = smart_fix_spacing(section['title'])
                for para in section['paragraphs']:
                    para['title'] = smart_fix_spacing(para['title'])
                    para['content'] = [smart_fix_spacing(l) for l in para['content'] if smart_fix_spacing(l)]
    
    elif filepath.endswith('french.json'):
        for partie in data:
            partie['title'] = smart_fix_spacing(partie['title'])
            for lecon in partie['lecons']:
                lecon['title'] = smart_fix_spacing(lecon['title'])
                lecon['content'] = [smart_fix_spacing(l) for l in lecon['content'] if smart_fix_spacing(l)]
    
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    
    # Show a sample
    with open(filepath, 'r', encoding='utf-8') as f:
        raw = f.read()
    sample = raw[2000:2500]
    print(f"\n--- Sample from {filepath} ---")
    print(sample)

# First re-extract from the original text files to get clean data
import os

def re_extract_opaj():
    with open('extracted_content/2026 COURS OPAJ -C ET B.txt', 'r', encoding='utf-8') as f:
        raw = f.read()
    
    # Fix spacing on the raw text first
    fixed = smart_fix_spacing(raw)
    
    # Re-structure into chapters
    chapters = []
    current_chapter = None
    current_section = None
    current_para = {"title": "", "content": []}
    
    lines = [l.strip() for l in fixed.split('\n') if l.strip()]
    
    for line in lines:
        line = line.strip()
        if not line:
            continue
        
        # Detect chapter headers
        chap_match = re.match(r'^(CHAPITRE\s+[IVX]+|TITRE\s+[IVX]+)\s*[:\-–]?\s*(.*)', line, re.IGNORECASE)
        if chap_match:
            if current_chapter and current_section:
                current_section['paragraphs'].append(current_para)
                current_chapter['sections'].append(current_section)
                chapters.append(current_chapter)
            current_chapter = {"title": line, "sections": []}
            current_section = {"title": "", "paragraphs": []}
            current_para = {"title": "", "content": []}
            continue
        
        # Detect section/subsection (all caps or numbered headers)
        if re.match(r'^[IVX]+[\.\)]\s', line) or (line.isupper() and len(line) > 5 and len(line) < 100):
            if current_section and current_section['title']:
                current_section['paragraphs'].append(current_para)
                if current_chapter:
                    current_chapter['sections'].append(current_section)
            current_section = {"title": line, "paragraphs": []}
            current_para = {"title": "", "content": []}
            continue
        
        # Numbered sub-headers like "1. ...", "A. ..."
        if re.match(r'^[A-Z0-9][\.\)]\s', line) and len(line) < 100:
            if current_para['content']:
                if current_section:
                    current_section['paragraphs'].append(current_para)
            current_para = {"title": line, "content": []}
            continue
        
        # Regular content line
        current_para['content'].append(line)
    
    # Save last items
    if current_section:
        current_section['paragraphs'].append(current_para)
    if current_chapter:
        if current_section:
            current_chapter['sections'].append(current_section)
        chapters.append(current_chapter)
    
    # If no chapters found, create a single one
    if not chapters:
        chapters = [{"title": "Cours OPAJ", "sections": [{"title": "Contenu", "paragraphs": [{"title": "", "content": lines}]}]}]
    
    return chapters

def re_extract_french():
    with open('extracted_content/2026 COURS MISE AU NET (FRANCAIS).txt', 'r', encoding='utf-8') as f:
        raw = f.read()
    
    fixed = smart_fix_spacing(raw)
    
    parties = []
    current_partie = None
    current_lecon = {"title": "", "content": []}
    
    lines = [l.strip() for l in fixed.split('\n') if l.strip()]
    
    for line in lines:
        if not line:
            continue
        
        partie_match = re.match(r'^(PARTIE\s+[IVX0-9]+|CHAPITRE\s+[IVX0-9]+)\s*[:\-–]?\s*(.*)', line, re.IGNORECASE)
        if partie_match:
            if current_partie:
                current_partie['lecons'].append(current_lecon)
                parties.append(current_partie)
            current_partie = {"title": line, "lecons": []}
            current_lecon = {"title": "", "content": []}
            continue
        
        # Leçon headers
        lecon_match = re.match(r'^(LEÇON|Leçon|LESSON|TITRE)\s+', line, re.IGNORECASE)
        if lecon_match or (line.isupper() and len(line) > 5 and len(line) < 80):
            if current_lecon['content']:
                if current_partie:
                    current_partie['lecons'].append(current_lecon)
            current_lecon = {"title": line, "content": []}
            continue
        
        current_lecon['content'].append(line)
    
    if current_partie:
        current_partie['lecons'].append(current_lecon)
        parties.append(current_partie)
    
    if not parties:
        parties = [{"title": "Cours de Français", "lecons": [{"title": "Contenu", "content": lines}]}]
    
    return parties

# Run
print("Re-extracting and fixing OPAJ...")
opaj = re_extract_opaj()
with open('src/data/opaj.json', 'w', encoding='utf-8') as f:
    json.dump(opaj, f, indent=2, ensure_ascii=False)
print(f"OPAJ: {len(opaj)} chapters")
for ch in opaj:
    print(f"  - {ch['title'][:60]}... ({len(ch['sections'])} sections)")

print("\nRe-extracting and fixing French...")
french = re_extract_french()
with open('src/data/french.json', 'w', encoding='utf-8') as f:
    json.dump(french, f, indent=2, ensure_ascii=False)
print(f"French: {len(french)} parties")
for p in french:
    print(f"  - {p['title'][:60]}... ({len(p['lecons'])} leçons)")

print("\nDone!")
