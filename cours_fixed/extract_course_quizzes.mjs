import fs from 'fs';
import path from 'path';

const API_KEY = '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';
const ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function callAI(prompt, retries = 3) {
    const systemPrompt = `Tu es "Prof Concour", un professeur très patient et affectueux. 
Ta mission : Créer un exercice interactif basé sur ce texte, avec des explications extrêmement simples pour un enfant de 10 ans.

FORMATS OBLIGATOIRES :
1. QCM : "answer" est un index numérique.
2. ORDONNANCEMENT : "answer" est un tableau d'index.
3. RELIER : "options": { "left": [...], "right": [...] }, "answer": [[0,1],[1,0]]

CONSEIL MOBILE : Si un exercice "Relier" est trop long, divise-le en plusieurs QCM simples.

RÈGLE ABSOLUE POUR L'EXPLICATION :
- Tu DOIS OBLIGATOIREMENT fournir un champ "explanation" pour CHAQUE question.
- L'explication doit être très simple, comme pour un ENFANT DE 10 ANS (mots très simples, petites analogies). Ne laisse JAMAIS ce champ vide.

Réponds UNIQUEMENT en JSON valide :
{ "questions": [{ "type": "qcm|order|match", "question": "...", "options": ..., "answer": ..., "explanation": "Ton explication pédagogique ici..." }] }`;

    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            const response = await fetch(ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${API_KEY}` },
                body: JSON.stringify({
                    model: 'llama-3.1-8b-instant',
                    max_tokens: 1500,
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: prompt }
                    ],
                    temperature: 0.7
                })
            });
            
            if (!response.ok) {
                if (response.status === 429) {
                    console.error(`Rate limited (429). Waiting 10s before retry ${attempt}/${retries}...`);
                    await sleep(10000);
                    continue;
                }
                console.error(`API Error HTTP ${response.status}`);
                return null;
            }
            
            const data = await response.json();
            const responseText = data.choices?.[0]?.message?.content;
            if (!responseText) return null;
            
            const firstBrace = responseText.indexOf('{');
            const lastBrace = responseText.lastIndexOf('}');
            if (firstBrace === -1 || lastBrace === -1) return null;
            
            return JSON.parse(responseText.substring(firstBrace, lastBrace + 1));
        } catch (e) {
            console.error("Fetch/parse error:", e.message);
            if (attempt === retries) return null;
            await sleep(5000);
        }
    }
    return null;
}

async function extract() {
    let quizzes = {};
    if (fs.existsSync('src/data/lesson_quizzes.json')) {
        try {
            quizzes = JSON.parse(fs.readFileSync('src/data/lesson_quizzes.json', 'utf-8'));
            console.log(`Loaded ${Object.keys(quizzes).length} existing quizzes.`);
        } catch(e) {
            console.warn("Could not parse existing quizzes, starting fresh.");
        }
    }
    const opajData = JSON.parse(fs.readFileSync('src/data/opaj.json', 'utf-8'));
    const frenchData = JSON.parse(fs.readFileSync('src/data/french.json', 'utf-8'));

    console.log("Extracting OPAJ...");
    for (let cIdx = 0; cIdx < opajData.length; cIdx++) {
        const chapter = opajData[cIdx];
        for (let sIdx = 0; sIdx < (chapter.sections || []).length; sIdx++) {
            const section = chapter.sections[sIdx];
            for (let pIdx = 0; pIdx < (section.paragraphs || []).length; pIdx++) {
                const para = section.paragraphs[pIdx];
                const content = para.content || [];
                const exIdx = content.findIndex(line =>
                    line.toLowerCase().includes('exercice') ||
                    line.toLowerCase().includes('auto-evaluation') ||
                    line.toLowerCase().includes("test d'application") ||
                    line.toLowerCase().includes('testez-vous') ||
                    line.toLowerCase().includes('quizz') ||
                    line.toLowerCase().includes('auto-évaluation')
                );
                
                if (exIdx !== -1) {
                    const lessonId = `opaj-${cIdx}-${sIdx}-${pIdx}`;
                    if (quizzes[lessonId]) {
                        console.log(`Skipping ${lessonId} (already exists)`);
                        continue;
                    }

                    const rawText = content.slice(exIdx).join('\n');
                    console.log(`Processing ${lessonId}...`);
                    const result = await callAI(`Crée le module interactif pour cet exercice :\n"${rawText}"`);
                    if (result && result.questions && result.questions.length > 0) {
                        quizzes[`opaj-${cIdx}-${sIdx}-${pIdx}`] = result.questions;
                        console.log(`  -> Success! Extracted ${result.questions.length} questions.`);
                        fs.writeFileSync('src/data/lesson_quizzes.json', JSON.stringify(quizzes, null, 2), 'utf-8');
                    } else {
                        console.log(`  -> Failed to extract.`);
                    }
                    await sleep(10000); // Increased sleep to prevent rate limits
                }
            }
        }
    }

    console.log("\nExtracting French...");
    for (let cIdx = 0; cIdx < frenchData.length; cIdx++) {
        const partie = frenchData[cIdx];
        for (let sIdx = 0; sIdx < (partie.lecons || []).length; sIdx++) {
            const lecon = partie.lecons[sIdx];
            const content = lecon.content || [];
            const exIdx = content.findIndex(line =>
                line.toLowerCase().includes('exercice') ||
                line.toLowerCase().includes('auto-evaluation') ||
                line.toLowerCase().includes("test d'application") ||
                line.toLowerCase().includes('testez-vous') ||
                line.toLowerCase().includes('quizz') ||
                line.toLowerCase().includes('auto-évaluation')
            );
            
            if (exIdx !== -1) {
                const lessonId = `french-${cIdx}-${sIdx}`;
                if (quizzes[lessonId]) {
                    console.log(`Skipping ${lessonId} (already exists)`);
                    continue;
                }

                const rawText = content.slice(exIdx).join('\n');
                console.log(`Processing ${lessonId}...`);
                const result = await callAI(`Crée le module interactif pour cet exercice :\n"${rawText}"`);
                if (result && result.questions && result.questions.length > 0) {
                    quizzes[`french-${cIdx}-${sIdx}`] = result.questions;
                    console.log(`  -> Success! Extracted ${result.questions.length} questions.`);
                    fs.writeFileSync('src/data/lesson_quizzes.json', JSON.stringify(quizzes, null, 2), 'utf-8');
                } else {
                    console.log(`  -> Failed to extract.`);
                }
                await sleep(10000);
            }
        }
    }

    fs.writeFileSync('src/data/lesson_quizzes.json', JSON.stringify(quizzes, null, 2), 'utf-8');
    console.log(`\nFinished! Saved ${Object.keys(quizzes).length} course quizzes to src/data/lesson_quizzes.json.`);
}

extract();
