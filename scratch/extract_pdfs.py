import PyPDF2
import os
import json

def extract_text_from_pdf(pdf_path):
    text = ""
    try:
        with open(pdf_path, 'rb') as file:
            reader = PyPDF2.PdfReader(file)
            for page in reader.pages:
                text += page.extract_text() + "\n"
    except Exception as e:
        print(f"Error reading {pdf_path}: {e}")
    return text

def main():
    cours_dir = "cours"
    output_dir = "extracted_content"
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
    
    files = [f for f in os.listdir(cours_dir) if f.endswith('.pdf')]
    
    for filename in files:
        print(f"Extracting {filename}...")
        path = os.path.join(cours_dir, filename)
        content = extract_text_from_pdf(path)
        
        output_file = os.path.join(output_dir, filename.replace('.pdf', '.txt'))
        with open(output_file, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Saved to {output_file}")

if __name__ == "__main__":
    main()
