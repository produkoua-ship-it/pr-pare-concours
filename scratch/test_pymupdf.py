import fitz # PyMuPDF
import json
import re
import os

def extract_text_pymupdf(pdf_path):
    doc = fitz.open(pdf_path)
    text = ""
    for page in doc:
        text += page.get_text()
    return text

print("Testing PyMuPDF extraction on OPAJ...")
text = extract_text_pymupdf('cours/2026 COURS OPAJ -C ET B.pdf')
# Show a snippet from somewhere in the middle where it was bad before
print("--- Extracted Sample ---")
lines = text.split('\n')
for i, line in enumerate(lines):
    if "citoyen" in line.lower() and len(line) > 20:
        print("\n".join(lines[max(0, i-2):min(len(lines), i+3)]))
        break

# Also save the raw text
os.makedirs('extracted_content', exist_ok=True)
with open('extracted_content/opaj_pymupdf.txt', 'w', encoding='utf-8') as f:
    f.write(text)
    
text_fr = extract_text_pymupdf('cours/2026 COURS MISE AU NET (FRANCAIS).pdf')
with open('extracted_content/french_pymupdf.txt', 'w', encoding='utf-8') as f:
    f.write(text_fr)
    
print("Saved both to extracted_content/")
