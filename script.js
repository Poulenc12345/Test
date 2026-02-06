// Données communes et utilitaires

// Fonction pour naviguer entre les sections
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
}

// Fonction pour activer les onglets
function setActiveTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(tabId).classList.add('active');
}

// Fonction pour sélectionner une option
function selectOption(optionElement, questionId, answer) {
    const questionDiv = optionElement.closest('.question');
    const allOptions = questionDiv.querySelectorAll('.option');
    
    // Retirer la sélection précédente
    allOptions.forEach(opt => opt.classList.remove('selected'));
    
    // Ajouter la nouvelle sélection
    optionElement.classList.add('selected');
    
    return answer;
}

// Fonction pour calculer le score
function calculateScore(questionsData, userAnswers) {
    let correctCount = 0;
    
    questionsData.forEach(q => {
        const userAnswer = userAnswers[q.id];
        if (userAnswer) {
            const correctOption = q.options.find(opt => opt.correct);
            if (userAnswer === correctOption.letter) {
                correctCount++;
            }
        }
    });
    
    return {
        count: correctCount,
        total: questionsData.length,
        percentage: Math.round((correctCount / questionsData.length) * 100)
    };
}

// Fonction pour obtenir un message de score
function getScoreMessage(percentage) {
    if (percentage === 100) {
        return "Excellent ! Parfait maîtrise ! 🎉";
    } else if (percentage >= 80) {
        return "Très bon travail ! Presque parfait ! 👍";
    } else if (percentage >= 60) {
        return "Bon travail ! Continue comme ça ! 💪";
    } else if (percentage >= 40) {
        return "Pas mal ! Il reste quelques points à revoir. 📚";
    } else {
        return "Revoyons la leçon ensemble. 📖";
    }
}

// Fonction pour générer des corrections
function generateCorrections(containerId, questionsData, userAnswers) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '';
    
    questionsData.forEach(q => {
        const userAnswer = userAnswers[q.id];
        const correctOption = q.options.find(opt => opt.correct);
        const userSelectedOption = q.options.find(opt => opt.letter === userAnswer);
        
        const isCorrect = userAnswer === correctOption.letter;
        
        const correctionDiv = document.createElement('div');
        correctionDiv.className = `correction-item ${isCorrect ? 'correct' : 'incorrect'}`;
        
        let answerComparisonHTML = '';
        if (!isCorrect && userSelectedOption) {
            answerComparisonHTML = `
                <div class="answer-comparison">
                    <div class="your-answer">
                        <div class="answer-label">Votre réponse :</div>
                        <strong>${userSelectedOption.letter}. ${userSelectedOption.text}</strong>
                    </div>
                    <div class="correct-answer">
                        <div class="answer-label">Réponse correcte :</div>
                        <strong>${correctOption.letter}. ${correctOption.text}</strong>
                    </div>
                </div>
            `;
        } else if (isCorrect) {
            answerComparisonHTML = `
                <div class="correct-answer">
                    <div class="answer-label">Votre réponse (correcte) :</div>
                    <strong>${correctOption.letter}. ${correctOption.text}</strong>
                </div>
            `;
        } else {
            answerComparisonHTML = `
                <div class="correct-answer">
                    <div class="answer-label">Réponse correcte :</div>
                    <strong>${correctOption.letter}. ${correctOption.text}</strong>
                </div>
            `;
        }
        
        correctionDiv.innerHTML = `
            <div class="question-header">
                <span class="question-number">${q.question}</span>
                <span class="status ${isCorrect ? 'correct' : 'incorrect'}">
                    ${isCorrect ? '✓ Correct' : '✗ Incorrect'}
                </span>
            </div>
            ${answerComparisonHTML}
            <div class="explanation">
                <strong>Explication :</strong> ${q.explanation}
            </div>
        `;
        
        container.appendChild(correctionDiv);
    });
}

// Fonction pour envoyer via WhatsApp
function sendViaWhatsApp(studentName, questionsData, userAnswers, exerciseTitle) {
    let message = `*${exerciseTitle}*%0A%0A`;
    message += `*Élève:* ${studentName}%0A%0A`;
    message += `*Réponses:*%0A`;
    
    questionsData.forEach(q => {
        const answer = userAnswers[q.id];
        message += `${q.id}. ${answer || '(non répondu)'}%0A`;
    });
    
    const whatsappUrl = `https://wa.me/?text=${message}`;
    window.open(whatsappUrl, '_blank');
}

// Fonction pour partager les résultats via WhatsApp
function shareResultsViaWhatsApp(studentName, score, scoreMessage, questionsData, userAnswers, exerciseTitle) {
    let message = `*Résultats - ${exerciseTitle}*%0A%0A`;
    message += `*Élève:* ${studentName}%0A`;
    message += `*Score:* ${score.count}/${score.total} (${score.percentage}%)%0A`;
    message += `*Commentaire:* ${scoreMessage}%0A%0A`;
    message += `*Détail des réponses:*%0A`;
    
    questionsData.forEach(q => {
        const userAnswer = userAnswers[q.id];
        const correctOption = q.options.find(opt => opt.correct);
        const isCorrect = userAnswer === correctOption.letter;
        
        message += `${q.id}. ${userAnswer || 'Non répondu'} - ${isCorrect ? '✓' : '✗'}%0A`;
    });
    
    const whatsappUrl = `https://wa.me/?text=${message}`;
    window.open(whatsappUrl, '_blank');
}

// Initialisation générique
function initializeExercise(exerciseData) {
    const container = document.querySelector('.exercise-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    exerciseData.questions.forEach(q => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'question';
        questionDiv.innerHTML = `
            <p>${q.question}</p>
            <div class="options">
                ${q.options.map(opt => `
                    <div class="option" data-question="${q.id}" data-answer="${opt.letter}">
                        <span class="option-letter">${opt.letter}</span>
                        <span>${opt.text}</span>
                    </div>
                `).join('')}
            </div>
        `;
        container.appendChild(questionDiv);
    });
}

// Fonction pour configurer les événements génériques
function setupExerciseEvents(exerciseData, exerciseTitle) {
    let selectedAnswers = new Array(exerciseData.questions.length + 1).fill(null);
    let userAnswers = new Array(exerciseData.questions.length + 1).fill(null);
    let scoreCalculated = false;
    
    // Options de réponse
    document.addEventListener('click', function(e) {
        if (e.target.closest('.option')) {
            const option = e.target.closest('.option');
            const questionId = parseInt(option.getAttribute('data-question'));
            const answer = option.getAttribute('data-answer');
            
            const questionDiv = option.closest('.question');
            const allOptions = questionDiv.querySelectorAll('.option');
            
            // Retirer la sélection précédente
            allOptions.forEach(opt => opt.classList.remove('selected'));
            
            // Ajouter la nouvelle sélection
            option.classList.add('selected');
            
            // Stocker la réponse
            selectedAnswers[questionId] = answer;
            userAnswers[questionId] = answer;
        }
    });
    
    // Onglets
    const tabExercise = document.getElementById('tab-exercise');
    const tabResults = document.getElementById('tab-results');
    
    if (tabExercise) {
        tabExercise.addEventListener('click', () => {
            showSection('exercise-section');
            setActiveTab('tab-exercise');
        });
    }
    
    if (tabResults) {
        tabResults.addEventListener('click', () => {
            if (!scoreCalculated) {
                alert("Veuillez d'abord valider vos réponses pour voir les résultats.");
                return;
            }
            showSection('results-section');
            setActiveTab('tab-results');
        });
    }
    
    // Bouton de validation
    const submitBtn = document.getElementById('submit-btn');
    if (submitBtn) {
        submitBtn.addEventListener('click', function() {
            const studentName = document.getElementById("student-name")?.value.trim();
            
            if (!studentName) {
                alert("Veuillez entrer votre nom avant de valider les réponses.");
                return;
            }
            
            // Vérifier si toutes les questions ont été répondues
            let allAnswered = true;
            let unansweredQuestions = [];
            
            for (let i = 1; i <= exerciseData.questions.length; i++) {
                if (selectedAnswers[i] === null) {
                    allAnswered = false;
                    unansweredQuestions.push(i);
                }
            }
            
            if (!allAnswered) {
                const confirmValidate = confirm(`Les questions suivantes n'ont pas été répondues : ${unansweredQuestions.join(', ')}. Voulez-vous quand même valider?`);
                if (!confirmValidate) return;
            }
            
            // Calculer le score
            const score = calculateScore(exerciseData.questions, userAnswers);
            
            // Afficher le score
            const scorePercentage = document.getElementById('score-percentage');
            const scoreText = document.getElementById('score-text');
            const scoreMessage = document.getElementById('score-message');
            
            if (scorePercentage) scorePercentage.textContent = `${score.percentage}%`;
            if (scoreText) scoreText.textContent = `${score.count}/${score.total}`;
            if (scoreMessage) scoreMessage.textContent = getScoreMessage(score.percentage);
            
            // Générer les corrections
            generateCorrections('corrections-list', exerciseData.questions, userAnswers);
            
            // Afficher les résultats
            showSection('results-section');
            setActiveTab('tab-results');
            scoreCalculated = true;
        });
    }
    
    // Bouton de réinitialisation
    const resetBtn = document.getElementById('reset-btn');
    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            // Réinitialiser les sélections visuelles
            document.querySelectorAll('.option').forEach(opt => opt.classList.remove('selected'));
            
            // Réinitialiser les tableaux
            selectedAnswers = new Array(exerciseData.questions.length + 1).fill(null);
            userAnswers = new Array(exerciseData.questions.length + 1).fill(null);
            
            // Réinitialiser le nom
            const nameInput = document.getElementById("student-name");
            if (nameInput) nameInput.value = "";
            
            // Réinitialiser le score
            scoreCalculated = false;
            
            // Revenir à l'exercice
            showSection('exercise-section');
            setActiveTab('tab-exercise');
            
            // Scroll au début
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
    
    // Bouton WhatsApp (exercice)
    const whatsappBtn = document.getElementById('whatsapp-btn');
    if (whatsappBtn) {
        whatsappBtn.addEventListener('click', function() {
            const studentName = document.getElementById("student-name")?.value.trim();
            
            if (!studentName) {
                alert("Veuillez entrer votre nom avant d'envoyer les réponses.");
                return;
            }
            
            sendViaWhatsApp(studentName, exerciseData.questions, selectedAnswers, exerciseTitle);
        });
    }
    
    // Bouton WhatsApp (résultats)
    const whatsappResultsBtn = document.getElementById('whatsapp-results-btn');
    if (whatsappResultsBtn) {
        whatsappResultsBtn.addEventListener('click', function() {
            if (!scoreCalculated) {
                alert("Veuillez d'abord valider vos réponses pour partager les résultats.");
                return;
            }
            
            const studentName = document.getElementById("student-name")?.value.trim();
            const score = calculateScore(exerciseData.questions, userAnswers);
            const scoreMsg = getScoreMessage(score.percentage);
            
            shareResultsViaWhatsApp(studentName, score, scoreMsg, exerciseData.questions, userAnswers, exerciseTitle);
        });
    }
    
    // Bouton retour
    const backBtn = document.getElementById('back-to-exercise');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            showSection('exercise-section');
            setActiveTab('tab-exercise');
        });
    }
}

// Navigation entre les pages
document.addEventListener('DOMContentLoaded', function() {
    // Pour la page d'accueil
    if (document.querySelector('.exercises-grid')) {
        // Initialiser la page d'accueil si nécessaire
        console.log("Page d'accueil chargée");
    }
    
    // Pour les pages d'exercice
    if (document.querySelector('.exercise-container')) {
        // Les exercices spécifiques initialiseront leurs propres données
        console.log("Page d'exercice chargée");
    }
});