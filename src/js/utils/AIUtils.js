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
        const results = await this.askQuestion(question);
        const relatedText = results.length > 0 ? results[0].content.join(' ') : "";
        const q = this.normalize(question);
        
        if (q.includes("expliquer") || q.includes("comprends pas") || q.includes("simple")) {
            if (relatedText) {
                return `Bien sûr ! Dans ce cours sur <strong>${lessonContext}</strong>, ce qu'il faut retenir c'est :<br><br>
                        ${relatedText.substring(0, 300)}...<br><br>
                        En d'autres termes, imagine que c'est une règle de base pour organiser la société. Est-ce que cela t'aide ?`;
            }
            return `Je vais t'aider à comprendre <strong>${lessonContext}</strong>. <br><br>
                    C'est un point essentiel du concours d'Adjoint Administratif. Peux-tu me préciser quel passage exact te semble difficile ? Je suis là pour vulgariser les termes techniques.`;
        }
        
        if (q.includes("exemple") || q.includes("concret")) {
            return `Pour illustrer ce point sur <strong>${lessonContext}</strong>, prenons un exemple concret de la vie d'un citoyen ou d'une mairie en Côte d'Ivoire. <br><br>
                    C'est souvent ainsi que les questions sont posées à l'examen !`;
        }
        
        if (results.length > 0) {
            return `Voici ce que dit le programme officiel sur ce point :<br><br>
                    "${results[0].content.join(' ').substring(0, 400)}..."<br><br>
                    C'est un passage très important à mémoriser pour l'épreuve écrite.`;
        }
        
        return `C'est une excellente question sur <strong>${lessonContext}</strong> ! <br><br>
                En tant que professeur, je te conseille de bien relire ce chapitre. Si ta question porte sur un terme précis, n'hésite pas à me le redemander.`;
    }
};
