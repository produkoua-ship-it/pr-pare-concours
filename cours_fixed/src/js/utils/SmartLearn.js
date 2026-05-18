export const SmartLearn = {

    getData() {
        try {
            const raw = localStorage.getItem('smart_learn');
            return (raw ? JSON.parse(raw) : null) || {
                wrongAnswers: {}, rightAnswers: {}, streaks: {}, lastStudy: null, totalSessions: 0
            };
        } catch (e) {
            return { wrongAnswers: {}, rightAnswers: {}, streaks: {}, lastStudy: null, totalSessions: 0 };
        }
    },

    save(data) {
        try {
            localStorage.setItem('smart_learn', JSON.stringify(data));
        } catch (e) {
            console.warn('Impossible de sauvegarder SmartLearn:', e);
        }
    },

    recordAnswer(question, isCorrect) {
        const data = this.getData();
        const key = question.question.substring(0, 50);
        if (isCorrect) {
            data.rightAnswers[key] = (data.rightAnswers[key] || 0) + 1;
        } else {
            data.wrongAnswers[key] = (data.wrongAnswers[key] || 0) + 1;
        }
        const ch = question.chapter || 'Général';
        if (!data.streaks[ch]) data.streaks[ch] = { right: 0, wrong: 0 };
        if (isCorrect) data.streaks[ch].right++;
        else data.streaks[ch].wrong++;

        data.lastStudy = new Date().toISOString();
        data.totalSessions++;
        this.save(data);
    },

    getWeakChapters() {
        const data = this.getData();
        const chapters = {};
        Object.entries(data.streaks).forEach(([ch, stats]) => {
            const total = stats.right + stats.wrong;
            if (total > 0) {
                chapters[ch] = {
                    name: ch, total,
                    right: stats.right, wrong: stats.wrong,
                    percent: Math.round((stats.right / total) * 100)
                };
            }
        });
        return Object.values(chapters).sort((a, b) => a.percent - b.percent);
    },

    getHardQuestions(allQuestions) {
        const data = this.getData();
        const scored = allQuestions.map(q => {
            const key = q.question.substring(0, 50);
            const wrong = data.wrongAnswers[key] || 0;
            const right = data.rightAnswers[key] || 0;
            return { ...q, wrongCount: wrong, rightCount: right, difficulty: wrong - right };
        });
        return scored.filter(q => q.difficulty > 0 || q.rightCount === 0)
                     .sort((a, b) => b.difficulty - a.difficulty);
    },

    getStats() {
        const data = this.getData();
        const totalRight = Object.values(data.rightAnswers).reduce((a, b) => a + b, 0);
        const totalWrong = Object.values(data.wrongAnswers).reduce((a, b) => a + b, 0);
        const total = totalRight + totalWrong;
        return {
            totalAnswered: total,
            successRate: total > 0 ? Math.round((totalRight / total) * 100) : 0,
            totalSessions: data.totalSessions,
            lastStudy: data.lastStudy,
            weakChapters: this.getWeakChapters()
        };
    }
};
