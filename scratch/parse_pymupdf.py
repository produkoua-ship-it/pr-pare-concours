import json
import re

def process_opaj():
    with open('extracted_content/opaj_pymupdf.txt', 'r', encoding='utf-8') as f:
        raw = f.read()
    
    # Minor cleanup
    raw = re.sub(r'Page\|\d+', '', raw)
    lines = [l.strip() for l in raw.split('\n') if l.strip()]
    
    chapters = []
    current_ch = None
    current_sec = None
    current_para = {"title": "", "content": []}
    
    for line in lines:
        if re.match(r'^\d+$', line) or len(line) < 2:
            continue
            
        # Chapter header
        ch_match = re.match(r'CHAPITRE\s*([IVX]+)\s*:\s*(.*)', line, re.IGNORECASE)
        if ch_match and len(line) < 120:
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
            
        # Section header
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
            
        # Sub-header
        sub_match = re.match(r'^(\d+|[A-Z])\s*[:\)\.]\s+(.+)', line)
        if sub_match and len(line) < 100 and not line[0].isdigit():
            if current_para['content'] and current_sec:
                current_sec['paragraphs'].append(current_para)
            current_para = {"title": line, "content": []}
            continue
            
        if current_para is not None:
            current_para['content'].append(line)
            
    if current_sec:
        if current_para['content']:
            current_sec['paragraphs'].append(current_para)
        if current_ch:
            current_ch['sections'].append(current_sec)
    if current_ch:
        chapters.append(current_ch)
        
    if not chapters:
        chapters = [{"title": "Cours OPAJ", "sections": [
            {"title": "Organisation Politique, Administrative et Judiciaire", 
             "paragraphs": [{"title": "", "content": lines}]}
        ]}]
        
    return chapters

def process_french():
    with open('extracted_content/french_pymupdf.txt', 'r', encoding='utf-8') as f:
        raw = f.read()
        
    raw = re.sub(r'Page\|\d+', '', raw)
    lines = [l.strip() for l in raw.split('\n') if l.strip()]
    
    parties = []
    current_p = None
    current_l = {"title": "", "content": []}
    
    for line in lines:
        if re.match(r'^\d+$', line) or len(line) < 2:
            continue
            
        p_match = re.match(r'(PARTIE\s+[IVX0-9]+|CHAPITRE\s+[IVX0-9]+)\s*[:\-–]?\s*(.*)', line, re.IGNORECASE)
        if p_match and len(line) < 120:
            if current_p:
                if current_l['content']:
                    current_p['lecons'].append(current_l)
                parties.append(current_p)
            current_p = {"title": line, "lecons": []}
            current_l = {"title": "", "content": []}
            continue
            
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

print("Rebuilding OPAJ...")
opaj = process_opaj()
with open('src/data/opaj.json', 'w', encoding='utf-8') as f:
    json.dump(opaj, f, indent=2, ensure_ascii=False)
print(f"OPAJ chapters: {len(opaj)}")

print("Rebuilding French...")
french = process_french()

# Add Dictations and Essay methodology manually to the French content
extra_part = {
    "title": "PRATIQUE : DICTÉES ET RÉDACTION",
    "lecons": [
        {
            "title": "MÉTHODOLOGIE DE LA RÉDACTION",
            "content": [
                "L'épreuve de rédaction (ou composition) vise à évaluer votre capacité à structurer vos idées, votre maîtrise de la langue et votre esprit de synthèse.",
                "1. ANALYSE DU SUJET : Prenez 10 minutes pour bien comprendre ce qui est demandé. Identifiez les mots-clés et délimitez le sujet.",
                "2. LE PLAN : Toute rédaction doit avoir une introduction, un développement et une conclusion.",
                "  - L'INTRODUCTION : Présente le sujet (amener le sujet), pose le problème (problématique) et annonce le plan.",
                "  - LE DÉVELOPPEMENT : Généralement en 2 ou 3 parties. Chaque idée principale doit être dans un paragraphe distinct, avec un argument et un exemple.",
                "  - LA CONCLUSION : Dresse le bilan de la réflexion et propose une ouverture (une question ou perspective plus large).",
                "3. CONSEILS PRATIQUES :",
                "  - Faites toujours un brouillon pour votre plan.",
                "  - Rédigez l'introduction et la conclusion au brouillon avant de les mettre au propre.",
                "  - Soignez votre écriture et aérez votre copie (sautez des lignes entre les grandes parties).",
                "  - Gardez 10 minutes à la fin pour relire et corriger les fautes d'orthographe."
            ]
        },
        {
            "title": "DICTÉE D'ENTRAÎNEMENT N°1 : L'Administration Ivoirienne",
            "content": [
                "INSTRUCTIONS : Demandez à quelqu'un de vous dicter ce texte, ou enregistrez-vous en le lisant pour l'écrire ensuite. Ne regardez pas le texte pendant l'écriture.",
                "TEXTE :",
                "L'administration publique est le bras séculier de l'État. Elle a pour mission de mettre en œuvre les politiques gouvernementales et de satisfaire les besoins d'intérêt général. Dans ce cadre, les fonctionnaires et agents de l'État doivent faire preuve de probité, de neutralité et de dévouement.",
                "Il est essentiel que le service public s'adapte continuellement aux exigences de la modernité. L'innovation technologique et la dématérialisation des procédures administratives constituent aujourd'hui des défis majeurs pour une administration ivoirienne plus efficace et plus proche du citoyen.",
                "MOTS DIFFICILES À VÉRIFIER : séculier, mettre en œuvre, intérêt général, probité, neutralité, dévouement, continuellement, exigences, dématérialisation, défis majeurs."
            ]
        },
        {
            "title": "DICTÉE D'ENTRAÎNEMENT N°2 : La Justice et le Droit",
            "content": [
                "INSTRUCTIONS : Écrivez ce texte sous la dictée, puis comparez avec ce modèle.",
                "TEXTE :",
                "Nul n'est censé ignorer la loi. Cet adage fondamental rappelle que chaque citoyen est présumé connaître les règles qui régissent la vie en société. La justice, pilier de l'État de droit, garantit le respect de ces règles et protège les droits fondamentaux des individus.",
                "Cependant, le système judiciaire n'est pas infaillible. C'est pourquoi le principe du double degré de juridiction permet à tout justiciable de contester une décision qu'il estime inéquitable en interjetant appel. Les magistrats, qu'ils soient du siège ou du parquet, exercent ainsi une lourde responsabilité qui exige impartialité et rigueur intellectuelle.",
                "MOTS DIFFICILES À VÉRIFIER : censé, présumé, régissent, société, pilier, garantit, infaillible, principe, justiciable, inéquitable, interjetant, parquet, exercent, impartialité, rigueur intellectuelle."
            ]
        }
    ]
}

french.append(extra_part)

with open('src/data/french.json', 'w', encoding='utf-8') as f:
    json.dump(french, f, indent=2, ensure_ascii=False)
print(f"French parties: {len(french)}")

print("Done! Perfectly spaced content generated.")
