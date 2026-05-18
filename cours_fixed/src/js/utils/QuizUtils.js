export const QuizUtils = {
    async loadQuestions() {
        try {
            const response = await fetch('/src/data/quizzes.json');
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (e) {
            console.error('Erreur chargement quizzes.json:', e);
            return [];
        }
    },

    // Fisher-Yates — distribution uniforme (l'ancien sort(() => Math.random()-0.5) était biaisé)
    shuffle(array) {
        const a = [...array];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    },

    getScoreLabel(score, total) {
        const percent = (score / total) * 100;
        if (percent >= 80) return 'Excellent ! Vous êtes prêt.';
        if (percent >= 60) return 'Bien, mais continuez à réviser.';
        if (percent >= 40) return 'Passable. Relisez vos cours.';
        return 'Insuffisant. Travaillez davantage.';
    }
};
