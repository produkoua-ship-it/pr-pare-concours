// Smart Learning Engine - Spaced Repetition & Weakness Tracking

export const SmartLearn = {
    
    // Get or init learning data
    getData() {
        return JSON.parse(localStorage.getItem('smart_learn')) || {
            wrongAnswers: {},   // { questionIndex: count }
            rightAnswers: {},
            streaks: {},        // { chapter: currentStreak }
            lastStudy: null,
            totalSessions: 0
        };
    },

    save(data) {
        localStorage.setItem('smart_learn', JSON.stringify(data));
    },

    // Record an answer
    recordAnswer(question, isCorrect) {
        const data = this.getData();
        const key = question.question.substring(0, 50);
        
        if (isCorrect) {
            data.rightAnswers[key] = (data.rightAnswers[key] || 0) + 1;
        } else {
            data.wrongAnswers[key] = (data.wrongAnswers[key] || 0) + 1;
        }
        
        // Track chapter streaks
        const ch = question.chapter || 'Général';
        if (!data.streaks[ch]) data.streaks[ch] = { right: 0, wrong: 0 };
        if (isCorrect) {
            data.streaks[ch].right++;
        } else {
            data.streaks[ch].wrong++;
        }
        
        data.lastStudy = new Date().toISOString();
        data.totalSessions++;
        this.save(data);
    },

    // Get weak chapters (most wrong answers)
    getWeakChapters() {
        const data = this.getData();
        const chapters = {};
        
        Object.entries(data.streaks).forEach(([ch, stats]) => {
            const total = stats.right + stats.wrong;
            if (total > 0) {
                chapters[ch] = {
                    name: ch,
                    total: total,
                    right: stats.right,
                    wrong: stats.wrong,
                    percent: Math.round((stats.right / total) * 100)
                };
            }
        });
        
        return Object.values(chapters).sort((a, b) => a.percent - b.percent);
    },

    // Get questions the user got wrong most (for spaced repetition)
    getHardQuestions(allQuestions) {
        const data = this.getData();
        const scored = allQuestions.map(q => {
            const key = q.question.substring(0, 50);
            const wrong = data.wrongAnswers[key] || 0;
            const right = data.rightAnswers[key] || 0;
            return { ...q, wrongCount: wrong, rightCount: right, difficulty: wrong - right };
        });
        
        // Return questions sorted by difficulty (most failed first)
        return scored.filter(q => q.difficulty > 0 || q.rightCount === 0)
                      .sort((a, b) => b.difficulty - a.difficulty);
    },

    // Get study stats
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
