import json
import re

def fix_text(text):
    """Fix stuck words from PDF extraction."""
    # Remove page markers
    text = re.sub(r'Page\|\d+', ' ', text)
    text = re.sub(r'^\d+/\d+\s*', '', text)
    text = re.sub(r'\.{4,}\d*', ' ', text)
    
    # Core fix: add space between lowercase+uppercase
    text = re.sub(r'([a-zàâäéèêëïîôùûüÿçæœ])([A-ZÀÂÄÉÈÊËÏÎÔÙÛÜŸÇÆŒ])', r'\1 \2', text)
    
    # Add space after punctuation
    text = re.sub(r'([.!?;:,])([A-Za-zÀ-ÿ])', r'\1 \2', text)
    text = re.sub(r'(\))([A-Za-zÀ-ÿ])', r'\1 \2', text)
    text = re.sub(r'([A-Za-zÀ-ÿ])(\()', r'\1 \2', text)
    
    # Fix apostrophe patterns - add space before the article
    text = re.sub(r"([a-zàâéèêëïîôùûüÿç])(l'|d'|n'|s'|c'|j'|qu'|jusqu'|lorsqu'|puisqu')", r'\1 \2', text)
    
    # Fix remaining stuck lowercase words using common French patterns
    # "despouvoirs" -> "des pouvoirs"
    preps = ["les", "des", "aux", "dans", "par", "pour", "sur", "sous", "avec", "sans",
             "entre", "vers", "chez", "selon", "depuis", "cette", "tout", "tous", "toute",
             "sont", "est", "ont", "peut", "doit", "fait", "soit", "mais", "donc",
             "comme", "plus", "très", "bien", "aussi", "encore", "même", "autre",
             "chaque", "tout", "leurs", "notre", "votre"]
    
    for w in preps:
        # word stuck to next word: "lespouvoir" -> "les pouvoir"
        text = re.sub(r'\b(' + w + r')([a-zàâéèêëïîôùûüÿç]{3,})', r'\1 \2', text, flags=re.IGNORECASE)
    
    # Fix "duPouvoir" "enCôte" etc (preposition stuck to uppercase word)  
    short_preps = ["du", "de", "le", "la", "au", "en", "un", "une", "et", "ou", "ce", "se"]
    for w in short_preps:
        text = re.sub(r'\b(' + w + r')([a-zàâéèêëïîôùûüÿç]{3,})', r'\1 \2', text, flags=re.IGNORECASE)
    
    # Clean multiple spaces
    text = re.sub(r' {2,}', ' ', text)
    return text.strip()


def process_opaj():
    with open('extracted_content/2026 COURS OPAJ -C ET B.txt', 'r', encoding='utf-8') as f:
        raw = f.read()
    
    # Fix spacing on the whole text first
    fixed = fix_text(raw)
    lines = [l.strip() for l in fixed.split('\n') if l.strip()]
    
    chapters = []
    current_ch = None
    current_sec = None
    current_para = {"title": "", "content": []}
    
    for line in lines:
        # Skip table of contents entries and page markers
        if re.match(r'^\d+$', line) or len(line) < 2:
            continue
        
        # Chapter header: "CHAPITRE I :" or "CHAPITRE II :"
        ch_match = re.match(r'CHAPITRE\s*([IVX]+)\s*:\s*(.*)', line, re.IGNORECASE)
        if ch_match and len(line) < 120:
            # Save previous
            if current_sec:
                if current_para['content']:
                    current_sec['paragraphs'].append(current_para)
                if current_ch:
                    current_ch['sections'].append(current_sec)
            if current_ch:
                chapters.append(current_ch)
            
            current_ch = {"title": line, "sections": []}
            current_sec = {"title": "", "paragraphs": []}
            current_para = {"title": "", "content": []}
            continue
        
        # Section header: "SECTION 1:" or all-caps line
        sec_match = re.match(r'(SECTION\s*\d+|§\s*\d+)\s*:\s*(.*)', line, re.IGNORECASE)
        if sec_match:
            if current_sec and current_sec['title']:
                if current_para['content']:
                    current_sec['paragraphs'].append(current_para)
                if current_ch:
                    current_ch['sections'].append(current_sec)
            current_sec = {"title": line, "paragraphs": []}
            current_para = {"title": "", "content": []}
            continue
        
        # Sub-header: numbered like "1: ...", "A) ..."
        sub_match = re.match(r'^(\d+|[A-Z])\s*[:\)\.]\s+(.+)', line)
        if sub_match and len(line) < 100 and not line[0].isdigit():
            if current_para['content'] and current_sec:
                current_sec['paragraphs'].append(current_para)
            current_para = {"title": line, "content": []}
            continue
        
        # Regular content
        if current_para is not None:
            current_para['content'].append(line)
    
    # Save last items
    if current_sec:
        if current_para['content']:
            current_sec['paragraphs'].append(current_para)
        if current_ch:
            current_ch['sections'].append(current_sec)
    if current_ch:
        chapters.append(current_ch)
    
    if not chapters:
        # Fallback: put everything in one big chapter
        chapters = [{"title": "Cours OPAJ", "sections": [
            {"title": "Organisation Politique, Administrative et Judiciaire", 
             "paragraphs": [{"title": "", "content": lines}]}
        ]}]
    
    return chapters


def process_french():
    with open('extracted_content/2026 COURS MISE AU NET (FRANCAIS).txt', 'r', encoding='utf-8') as f:
        raw = f.read()
    
    fixed = fix_text(raw)
    lines = [l.strip() for l in fixed.split('\n') if l.strip()]
    
    parties = []
    current_p = None
    current_l = {"title": "", "content": []}
    
    for line in lines:
        if re.match(r'^\d+$', line) or len(line) < 2:
            continue
        
        # Partie header
        p_match = re.match(r'(PARTIE\s+[IVX0-9]+|CHAPITRE\s+[IVX0-9]+)\s*[:\-–]?\s*(.*)', line, re.IGNORECASE)
        if p_match and len(line) < 120:
            if current_p:
                if current_l['content']:
                    current_p['lecons'].append(current_l)
                parties.append(current_p)
            current_p = {"title": line, "lecons": []}
            current_l = {"title": "", "content": []}
            continue
        
        # Lesson/section headers (short uppercase lines)
        if line.isupper() and 5 < len(line) < 80:
            if current_l['content']:
                if current_p:
                    current_p['lecons'].append(current_l)
            current_l = {"title": line, "content": []}
            continue
        
        current_l['content'].append(line)
    
    if current_p:
        if current_l['content']:
            current_p['lecons'].append(current_l)
        parties.append(current_p)
    
    if not parties:
        parties = [{"title": "Cours de Français - Mise au Net", "lecons": [
            {"title": "Contenu complet", "content": lines}
        ]}]
    
    return parties


# === RUN ===
print("Processing OPAJ...")
opaj = process_opaj()
with open('src/data/opaj.json', 'w', encoding='utf-8') as f:
    json.dump(opaj, f, indent=2, ensure_ascii=False)

total_content = 0
for ch in opaj:
    for s in ch['sections']:
        for p in s['paragraphs']:
            total_content += len(' '.join(p['content']))
    print(f"  {ch['title'][:70]} ({len(ch['sections'])} sections)")
print(f"  Total: {total_content} caractères\n")

print("Processing French...")
french = process_french()
with open('src/data/french.json', 'w', encoding='utf-8') as f:
    json.dump(french, f, indent=2, ensure_ascii=False)

total_fr = 0
for p in french:
    for l in p['lecons']:
        total_fr += len(' '.join(l['content']))
    print(f"  {p['title'][:70]} ({len(p['lecons'])} leçons)")
print(f"  Total: {total_fr} caractères\n")

# Show sample to verify spacing
with open('src/data/opaj.json', 'r', encoding='utf-8') as f:
    data = json.load(f)
if data:
    sample = data[0]['sections'][0]['paragraphs'][0]['content'][:3] if data[0]['sections'][0]['paragraphs'] else []
    print("=== SAMPLE (OPAJ first 3 lines) ===")
    for s in sample:
        print(s[:120])

print("\nDone!")
