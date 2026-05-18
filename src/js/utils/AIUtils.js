export const AIUtils = {
    isOnline() {
        return navigator.onLine;
    },

    normalize(text) {
        if (!text) return "";
        return text.toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    },

    async getRandomTip() {
        if (!this.isOnline()) {
            return { topic: "Conseil", content: "Révisez régulièrement les cours déjà téléchargés. Tout est disponible hors ligne !", source: "Mode hors ligne" };
        }
        try {
            const response = await fetch('/src/data/opaj.json');
            const data = await response.json();
            if (!data || data.length === 0) return { topic: "Conseil", content: "Réviser régulièrement est la clé du succès !", source: "Système" };

            const chapter = data[Math.floor(Math.random() * data.length)];
            if (!chapter.sections || chapter.sections.length === 0) return { topic: chapter.title, content: "Découvrez ce chapitre dans vos cours.", source: chapter.title };

            const section = chapter.sections[Math.floor(Math.random() * chapter.sections.length)];
            if (!section.paragraphs || section.paragraphs.length === 0) return { topic: section.title, content: "Découvrez cette section dans vos cours.", source: chapter.title };

            const para = section.paragraphs[Math.floor(Math.random() * section.paragraphs.length)];

            return {
                topic: para.title || section.title,
                content: (para.content && para.content.length > 0) ? para.content[0] : "Réviser régulièrement est la clé du succès !",
                source: chapter.title
            };
        } catch (e) {
            return { topic: "Conseil", content: "Réviser régulièrement est la clé du succès !", source: "Système" };
        }
    },

    async askQuestion(query) {
        const normQuery = this.normalize(query);
        if (!normQuery) return [];

        const opaj = await (await fetch('/src/data/opaj.json')).json();
        const french = await (await fetch('/src/data/french.json')).json();

        let results = [];

        // Search OPAJ
        opaj.forEach(c => {
            const cTitle = this.normalize(c.title);
            c.sections.forEach(s => {
                const sTitle = this.normalize(s.title);
                s.paragraphs.forEach(p => {
                    const pTitle = this.normalize(p.title);
                    const pContent = p.content.map(l => this.normalize(l)).join(" ");

                    let score = 0;
                    if (cTitle.includes(normQuery)) score += 5;
                    if (sTitle.includes(normQuery)) score += 10;
                    if (pTitle.includes(normQuery)) score += 15;
                    if (pContent.includes(normQuery)) score += 20;

                    if (score > 0) {
                        results.push({
                            title: p.title || s.title || c.title,
                            content: p.content.slice(0, 2),
                            score: score,
                            category: 'OPAJ'
                        });
                    }
                });
            });
        });

        // Search French
        french.forEach(p => {
            const pTitle = this.normalize(p.title);
            p.lecons.forEach(l => {
                const lTitle = this.normalize(l.title);
                const lContent = l.content.map(line => this.normalize(line)).join(" ");

                let score = 0;
                if (pTitle.includes(normQuery)) score += 5;
                if (lTitle.includes(normQuery)) score += 15;
                if (lContent.includes(normQuery)) score += 20;

                if (score > 0) {
                    results.push({
                        title: l.title || p.title,
                        content: l.content.slice(0, 2),
                        score: score,
                        category: 'Français'
                    });
                }
            });
        });

        // Sort by score and take top 5
        return results
            .sort((a, b) => b.score - a.score)
            .slice(0, 5);
    },

    // Integration with Groq API (Llama 3.1 8B Instant)
    async _callAI(prompt, systemPrompt = "Tu es Prof Conco, un expert en pédagogie pour les concours administratifs en Côte d'Ivoire.") {
        if (!this.isOnline()) {
            throw new Error("offline");
        }
        const apiKey = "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";
        const endpoint = "https://api.groq.com/openai/v1/chat/completions";

        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 15000);

            const response = await fetch(endpoint, {
                method: 'POST',
                signal: controller.signal,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: "llama-3.1-8b-instant",
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: prompt }
                    ],
                    temperature: 0.7
                })
            });
            clearTimeout(timeout);

            if (!response.ok) {
                const errorData = await response.json();
                console.error("Groq API Error:", errorData);
                throw new Error(errorData.error?.message || "Erreur Groq");
            }

            const data = await response.json();
            return data.choices[0].message.content;
        } catch (error) {
            console.error("AI Integration Error (Groq):", error);
            throw error;
        }
    },

    async getPedagogicalResponse(question, lessonContext) {
        if (!this.isOnline()) {
            return "<p><strong>🔌 Mode hors ligne</strong></p><p>Le professeur a besoin d'une connexion Internet pour répondre à vos questions personnalisées.</p><p>En attendant, continuez à réviser les cours et quiz qui sont déjà disponibles hors ligne !</p>";
        }
        const results = await this.askQuestion(question);
        const relatedText = results.length > 0 ? results[0].content.join(' ') : "";

        const systemPrompt = "Tu es 'Prof Conco', un assistant bienveillant pour le concours d'Adjoint Administratif. Réponds en HTML basique (<strong>, <br>). Pas de Markdown.";
        const prompt = `Contexte : ${lessonContext}\nSupport : ${relatedText}\nQuestion de l'élève : ${question}`;

        try {
            return await this._callAI(prompt, systemPrompt);
        } catch (e) {
            if (!this.isOnline()) {
                return "<p><strong>🔌 Mode hors ligne</strong></p><p>Le professeur a besoin d'une connexion Internet.</p>";
            }
            return "Désolé, Prof Conco est momentanément indisponible. Veuillez réessayer plus tard.";
        }
    },

    async getDeepExplanation(lessonTitle, lessonContent) {
        if (!this.isOnline()) {
            return "<p><strong>🔌 Mode hors ligne</strong></p><p>L'explication détaillée par Prof Concour nécessite une connexion Internet.</p><p>Continuez à lire attentivement le cours ci-dessus. La relecture est une excellente méthode d'apprentissage !</p>";
        }
        const systemPrompt = `Tu es "Prof Concour", un expert en vulgarisation pédagogique. Ton but est d'expliquer des cours complexes à des élèves qui ont de grandes difficultés de compréhension.

Utilise un langage simple, des images parlantes et une structure très claire.

CONSIGNE STRICTE : Ne donne JAMAIS les corrections ou les réponses aux exercices du cours. Ton rôle est d'expliquer la THÉORIE pour que l'élève puisse trouver la réponse par lui-même.

Structure obligatoire de ta réponse (en HTML uniquement) :

<h1>📖 1. La Leçon "Version Facile"</h1>
- Explique les concepts comme à un débutant.
- Utilise des listes à puces pour ne pas surcharger le texte.
- Mets en gras (<strong>notion</strong>) les mots clés.
- Donne un exemple de la vie quotidienne en Côte d'Ivoire.

<h1>💡 2. Guide pour réussir l'exercice</h1>
- Explique la méthode à suivre pour résoudre l'exercice présent dans le cours.
- Donne des indices, mais SURTOUT PAS la réponse.

<h1>🧠 3. Défi Rapide</h1>
- Pose 2 petites questions de réflexion pour vérifier que l'élève a compris la base.`;

        const prompt = `Cours à simplifier :
Titre : "${lessonTitle}"
Contenu : "${lessonContent.substring(0, 2500)}"`;

        try {
            return await this._callAI(prompt, systemPrompt);
        } catch (e) {
            if (!this.isOnline()) {
                return "<p><strong>🔌 Mode hors ligne</strong></p><p>L'explication détaillée nécessite une connexion Internet.</p>";
            }
            return "Désolé, Prof Concour n'a pas pu simplifier ce cours pour le moment.";
        }
    },

    async structureExercise(rawText) {
        if (!this.isOnline()) {
            return null;
        }
        const systemPrompt = `Tu es Prof Concour. Adapte le format à CHAQUE type d'exercice.

FORMATS :
1. QCM : Pour choix unique. "answer" est un index.
2. ORDONNANCEMENT : Pour texte à trous ou suite logique. "answer" est un tableau d'index.
3. RELIER (Matching) : Pour associer des éléments.
   Structure pour RELIER :
   "options": { "left": ["A", "B"], "right": ["1", "2"] }
   "answer": [[0,1], [1,0]] // Indice gauche relié à indice droit

CONSEIL MOBILE : Si un exercice de type "Relier" est trop long, divise-le en plusieurs QCM simples (ex: "Qu'est-ce qui va avec A ?").

Réponds UNIQUEMENT en JSON :
{ "questions": [{ "type": "qcm|order|match", "question": "...", "options": ..., "answer": ..., "explanation": "..." }] }`;

        const prompt = `Crée le module interactif idéal pour cet exercice :\n"${rawText}"`;

        try {
            const responseText = await this._callAI(prompt, systemPrompt);
            const firstBrace = responseText.indexOf('{');
            const lastBrace = responseText.lastIndexOf('}');
            if (firstBrace === -1 || lastBrace === -1) return null;
            const jsonText = responseText.substring(firstBrace, lastBrace + 1);
            return JSON.parse(jsonText);
        } catch (error) {
            return null;
        }
    }
};

