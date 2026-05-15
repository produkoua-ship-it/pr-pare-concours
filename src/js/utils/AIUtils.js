export const AIUtils = {
    normalize(text) {
        if (!text) return "";
        return text.toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    },

    async getRandomTip() {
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

    async getPedagogicalResponse(question, lessonContext) {
        const apiKey = "AIzaSyBjbFvGM7QXZpizg4aKUeaUQMaDYr5T3RQ";
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`;

        // Get context from local JSON
        const results = await this.askQuestion(question);
        const relatedText = results.length > 0 ? results[0].content.join(' ') : "";

        const prompt = `Tu es un professeur bienveillant et expert préparant un candidat au Concours d'Adjoint Administratif en Côte d'Ivoire. 
Le chapitre actuellement étudié par l'élève est : "${lessonContext}".
Voici un extrait de son support de cours officiel : "${relatedText.substring(0, 600)}".

L'élève te pose cette question précise : "${question}".

Ta mission :
1. Répondre directement à la question de manière très pédagogique et simple à comprendre.
2. Utiliser un exemple concret ou une analogie (idéalement liée à l'administration ivoirienne).
3. Rester encourageant.

Contraintes de format (TRÈS IMPORTANT) :
- Formate ta réponse UNIQUEMENT en HTML basique (utilise <br> pour les sauts de ligne, <strong> pour mettre en valeur les mots importants).
- N'utilise JAMAIS la syntaxe Markdown (pas de ** ou de ##).
- NE METS PAS ta réponse dans un bloc de code HTML (n'écris jamais \`\`\`html). Renvoie le texte directement.
- Reste concis (2 à 3 petits paragraphes maximum).`;

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }]
                })
            });

            if (!response.ok) {
                console.error("API Error", response.status);
                return "Je suis désolé, je rencontre une surcharge technique. Prenez une grande respiration et réessayez dans quelques instants.";
            }

            const data = await response.json();
            if (data.candidates && data.candidates[0].content.parts[0].text) {
                let htmlText = data.candidates[0].content.parts[0].text;
                // Nettoyage au cas où l'IA renvoie quand même des balises de code
                htmlText = htmlText.replace(/```html/g, '').replace(/```/g, '');
                return htmlText;
            }
            
            return "Désolé, je n'ai pas pu formuler une réponse claire.";
        } catch (error) {
            console.error("Gemini API Error:", error);
            return "Impossible de me connecter. Vérifiez que votre connexion internet est active et que la clé API est valide.";
        }
    }
};
