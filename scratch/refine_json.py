import json
import re

def clean_text(text):
    if not text: return ""
    text = re.sub(r'\.{3,}\s*\d*', '', text)
    return text.strip()

def process_opaj():
    with open('extracted_content/opaj_pymupdf.txt', 'r', encoding='utf-8') as f:
        raw = f.read()
    raw = re.sub(r'Page\|\d+', '', raw)
    lines = [l.strip() for l in raw.split('\n') if l.strip()]
    chapters = []
    current_ch = None
    current_sec = None
    current_para = {"title": "", "content": []}
    for line in lines:
        if '....' in line: continue
        ch_match = re.match(r'CHAPITRE\s*([IVX]+)\s*[:\-–]?\s*(.*)', line, re.IGNORECASE)
        if ch_match and len(line) < 120:
            if current_sec:
                if current_para['content']: current_sec['paragraphs'].append(current_para)
                if current_ch: current_ch['sections'].append(current_sec)
            if current_ch and current_ch['sections']: chapters.append(current_ch)
            current_ch = {"title": clean_text(line), "sections": []}
            current_sec = {"title": "", "paragraphs": []}
            current_para = {"title": "", "content": []}
            continue
        sec_match = re.match(r'(SECTION\s*\d+|§\s*\d+|[IVX]+\s*[:\-–])\s*(.*)', line, re.IGNORECASE)
        if sec_match and len(line) < 120:
            if current_sec and current_sec['title']:
                if current_para['content']: current_sec['paragraphs'].append(current_para)
                if current_ch: current_ch['sections'].append(current_sec)
            current_sec = {"title": clean_text(line), "paragraphs": []}
            current_para = {"title": "", "content": []}
            continue
        if current_para is not None: current_para['content'].append(line)
    if current_sec:
        if current_para['content']: current_sec['paragraphs'].append(current_para)
        if current_ch: current_ch['sections'].append(current_sec)
    if current_ch and current_ch['sections']: chapters.append(current_ch)
    return chapters

def process_french():
    with open('extracted_content/french_pymupdf.txt', 'r', encoding='utf-8') as f:
        raw = f.read()
    raw = re.sub(r'\d+/\d+', '', raw)
    lines = [l.strip() for l in raw.split('\n') if l.strip()]
    parties = []
    current_p = None
    current_l = None
    for i, line in enumerate(lines):
        if '....' in line: continue
        p_match = re.match(r'(PARTIE\s+[IVX0-9]+|CHAPITRE\s+[IVX0-9]+)\s*[:\-–]?\s*(.*)', line, re.IGNORECASE)
        if p_match and len(line) < 100:
            if current_p:
                if current_l and current_l['content']: current_p['lecons'].append(current_l)
                if current_p['lecons']: parties.append(current_p)
            # Merge with next line if it's a subtitle
            full_title = line
            if i+1 < len(lines) and not re.match(r'(PARTIE|CHAPITRE|Leçon)', lines[i+1], re.IGNORECASE) and len(lines[i+1]) < 50:
                full_title += " : " + lines[i+1]
            current_p = {"title": clean_text(full_title), "lecons": []}
            current_l = None
            continue
        l_match = re.match(r'^(LEÇON|Leçon|LESSON)\s*(\d+)?\s*[:\-–]?\s*(.*)', line, re.IGNORECASE)
        if l_match and len(line) < 120:
            if current_l and current_l['content']:
                if current_p: current_p['lecons'].append(current_l)
            current_l = {"title": clean_text(line), "content": []}
            continue
        if current_l: current_l['content'].append(line)
    if current_p:
        if current_l and current_l['content']: current_p['lecons'].append(current_l)
        if current_p['lecons']: parties.append(current_p)
    return parties

print("Refining OPAJ...")
opaj = process_opaj()
with open('src/data/opaj.json', 'w', encoding='utf-8') as f:
    json.dump(opaj, f, indent=2, ensure_ascii=False)

print("Refining French...")
french = process_french()

# Filter out parts that are obviously Table of Contents (low content ratio)
final_french = []
for p in french:
    total_content_len = sum(len(" ".join(l['content'])) for l in p['lecons'])
    # If a PARTIE has less than 300 characters of content, it's probably just a ToC list
    if total_content_len > 300:
        final_french.append(p)

# Add Practice
practice = {
    "title": "PRATIQUE : DICTÉES ET RÉDACTION",
    "lecons": [
        {
            "title": "MÉTHODOLOGIE DE LA RÉDACTION",
            "content": [
                "L'épreuve de rédaction vise à évaluer votre capacité à structurer vos idées, votre maîtrise de la langue et votre esprit de synthèse.",
                "1. ANALYSE DU SUJET : Prenez 10 minutes pour bien comprendre ce qui est demandé. Identifiez les mots-clés.",
                "2. LE PLAN :",
                "  - INTRODUCTION : Amener le sujet, poser la problématique, annoncer le plan.",
                "  - DÉVELOPPEMENT : Argumenter avec des exemples clairs. Utilisez des connecteurs logiques.",
                "  - CONCLUSION : Synthétiser et ouvrir le débat.",
                "3. CONSEILS : Soignez votre écriture, évitez les ratures et relisez-vous attentivement."
            ]
        },
        {
            "title": "DICTÉE N°1 : La décentralisation en Côte d'Ivoire",
            "content": [
                "La décentralisation est une politique de transfert de compétences et de ressources de l'État vers les collectivités territoriales. En Côte d'Ivoire, ce processus vise à rapprocher l'administration des administrés afin de favoriser un développement local harmonieux.",
                "Le District Autonome, la Région et la Commune constituent les échelons essentiels de cette architecture. Chaque collectivité dispose d'un conseil élu au suffrage universel direct, garantissant ainsi une gestion démocratique des affaires locales.",
                "Cependant, la réussite de cette réforme exige un engagement fort de la part des élus locaux et une participation active des populations. La transparence dans la gestion financière et la rigueur dans l'exécution des projets de développement sont les conditions sine qua non d'une décentralisation réussie."
            ]
        }
    ]
}
final_french.append(practice)

with open('src/data/french.json', 'w', encoding='utf-8') as f:
    json.dump(final_french, f, indent=2, ensure_ascii=False)

print("Done! Course content should be much cleaner and more complete.")
