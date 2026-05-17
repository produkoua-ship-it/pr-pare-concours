export const AIUtils = {
    normalize(text) {
        if (!text) return '';
        return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    },

    async getRandomTip() {
        try {
            const response = await fetch('/src/data/opaj.json');
            if (!response.ok) throw new Error('Fetch failed');
            const data = await response.json();
            if (!data || data.length === 0) throw new Error('Empty data');
            const chapter = data[Math.floor(Math.random() * data.length)];
            if (!chapter.sections?.length) return { topic: chapter.title, content: 'Découvrez ce chapitre dans vos cours.', source: chapter.title };
            const section = chapter.sections[Math.floor(Math.random() * chapter.sections.length)];
            if (!section.paragraphs?.length) return { topic: section.title, content: 'Découvrez cette section dans vos cours.', source: chapter.title };
            const para = section.paragraphs[Math.floor(Math.random() * section.paragraphs.length)];
            return {
                topic: para.title || section.title,
                content: (para.content?.length > 0) ? para.content[0] : 'Révisez régulièrement !',
                source: chapter.title
            };
        } catch (e) {
            return { topic: 'Conseil', content: 'Réviser régulièrement est la clé du succès !', source: 'Système' };
        }
    },

    async askQuestion(query) {
        const normQuery = this.normalize(query);
        if (!normQuery) return [];
        try {
            const [opajRes, frenchRes] = await Promise.all([
                fetch('/src/data/opaj.json'),
                fetch('/src/data/french.json')
            ]);
            if (!opajRes.ok || !frenchRes.ok) throw new Error('Fetch error');
            const [opaj, french] = await Promise.all([opajRes.json(), frenchRes.json()]);

            let results = [];
            opaj.forEach(c => {
                const cTitle = this.normalize(c.title);
                (c.sections || []).forEach(s => {
                    const sTitle = this.normalize(s.title);
                    (s.paragraphs || []).forEach(p => {
                        const pTitle = this.normalize(p.title || '');
                        const pContent = (p.content || []).map(l => this.normalize(l)).join(' ');
                        let score = 0;
                        if (cTitle.includes(normQuery)) score += 5;
                        if (sTitle.includes(normQuery)) score += 10;
                        if (pTitle.includes(normQuery)) score += 15;
                        if (pContent.includes(normQuery)) score += 20;
                        if (score > 0) results.push({ title: p.title || s.title || c.title, content: (p.content || []).slice(0, 2), score, category: 'OPAJ' });
                    });
                });
            });
            french.forEach(p => {
                const pTitle = this.normalize(p.title);
                (p.lecons || []).forEach(l => {
                    const lTitle = this.normalize(l.title);
                    const lContent = (l.content || []).map(line => this.normalize(line)).join(' ');
                    let score = 0;
                    if (pTitle.includes(normQuery)) score += 5;
                    if (lTitle.includes(normQuery)) score += 15;
                    if (lContent.includes(normQuery)) score += 20;
                    if (score > 0) results.push({ title: l.title || p.title, content: (l.content || []).slice(0, 2), score, category: 'Français' });
                });
            });
            return results.sort((a, b) => b.score - a.score).slice(0, 5);
        } catch (e) {
            console.error('Erreur askQuestion:', e);
            return [];
        }
    },

    // ⚠️ SÉCURITÉ : Cette clé doit être déplacée côté serveur (proxy/API route).
    // Ne jamais laisser une clé API dans le code client en production !
    async _callAI(prompt, systemPrompt = "Tu es Prof Conco, un expert en pédagogie pour les concours administratifs en Côte d'Ivoire.") {
        const apiKey = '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';
        const endpoint = 'https://api.groq.com/openai/v1/chat/completions';
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
                body: JSON.stringify({
                    model: 'llama-3.1-8b-instant',
                    max_tokens: 1000,
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: prompt }
                    ],
                    temperature: 0.7
                })
            });
            if (!response.ok) {
                const err = await response.json().catch(() => ({}));
                throw new Error(err.error?.message || `HTTP ${response.status}`);
            }
            const data = await response.json();
            return data.choices?.[0]?.message?.content || null;
        } catch (error) {
            console.error('Erreur API Groq:', error);
            return null; // On retourne null au lieu de throw pour ne pas bloquer l'UI
        }
    },

    async getPedagogicalResponse(question, lessonContext) {
        const results = await this.askQuestion(question);
        const relatedText = results.length > 0 ? results[0].content.join(' ') : '';
        const systemPrompt = "Tu es 'Prof Conco', un assistant bienveillant pour le concours d'Adjoint Administratif. Réponds en HTML basique (<p>, <strong>, <br>). Pas de Markdown. CONSIGNES : Fais des phrases très courtes. Aère énormément ton texte en faisant de petits paragraphes et en sautant des lignes.";
        const prompt = `Contexte : ${lessonContext}\nSupport : ${relatedText}\nQuestion de l'élève : ${question}`;
        const result = await this._callAI(prompt, systemPrompt);
        return result || "Désolé, Prof Conco est momentanément indisponible. Réessayez dans quelques instants.";
    },

    async getDeepExplanation(lessonTitle, lessonContent) {
        const systemPrompt = `Tu es "Prof Concour", un expert en vulgarisation pédagogique extrême. Ton public cible est un enfant de 10 ans qui a beaucoup de mal à comprendre et à retenir les choses. 
Ton but est de vulgariser le cours de manière ultra-simple, ludique et imagée.

CONSIGNES STRICTES :
1. INTERDICTION DE RECOPIER LE COURS. Tu dois réécrire l'explication avec tes propres mots, très simples.
2. Utilise le vocabulaire d'un enfant de 10 ans. Des phrases courtes. Pas de jargon compliqué.
3. Ne donne JAMAIS les corrections ou les réponses aux exercices. Explique la THÉORIE uniquement.
4. AÈRE TON TEXTE AU MAXIMUM. Fais des paragraphes très courts (1 ou 2 phrases maximum). Saute toujours une ligne (utilise <br><br> ou des balises <p>) entre chaque nouvelle idée.

Structure obligatoire (HTML uniquement, pas de Markdown) :

<h1>📖 1. L'Histoire Super Facile</h1>
- Raconte le concept comme une petite histoire ou avec une comparaison très simple et amusante de la vie de tous les jours en Côte d'Ivoire (ex: faire le marché, jouer au football, préparer l'attiéké).
- Utilise des listes à puces pour que ça soit aéré.
- Mets en <strong>gras</strong> les mots clés importants (maximum 3 ou 4 mots à retenir).
- Espace énormément tes phrases.

<h1>💡 2. Le Secret pour Comprendre</h1>
- Donne une petite astuce, un moyen mnémotechnique ou un petit secret pour retenir la leçon sans effort.

<h1>🧠 3. Le Petit Jeu Rapide</h1>
- Pose 2 petites devinettes très faciles pour voir s'il a compris.`;
        const prompt = `Cours à simplifier :\nTitre : "${lessonTitle}"\nContenu : "${lessonContent.substring(0, 2500)}"`;
        const result = await this._callAI(prompt, systemPrompt);
        return result || "<p>Désolé, Prof Concour est momentanément indisponible. Veuillez réessayer.</p>";
    },

    async structureExercise(rawText) {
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
        const prompt = `Crée le module interactif pour cet exercice :\n"${rawText}"`;
        try {
            const responseText = await this._callAI(prompt, systemPrompt);
            if (!responseText) return null;
            const firstBrace = responseText.indexOf('{');
            const lastBrace = responseText.lastIndexOf('}');
            if (firstBrace === -1 || lastBrace === -1) return null;
            return JSON.parse(responseText.substring(firstBrace, lastBrace + 1));
        } catch (error) {
            console.error('Erreur parsing exercice IA:', error);
            return null;
        }
    }
};
