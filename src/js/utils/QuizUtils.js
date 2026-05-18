export const QuizUtils = {
    async loadQuestions() {
        const response = await fetch('/src/data/quizzes.json');
        return await response.json();
    },
    
    shuffle(array) {
        return array.sort(() => Math.random() - 0.5);
    },
    
    getScoreLabel(score, total) {
        const percent = (score / total) * 100;
        if (percent >= 80) return "Excellent ! Vous êtes prêt.";
        if (percent >= 60) return "Bien, mais continuez à réviser.";
        if (percent >= 40) return "Passable. Relisez vos cours.";
        return "Insuffisant. Travaillez davantage.";
    }
};
