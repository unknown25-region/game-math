// Game State
const gameState = {
    playerName: '',
    playerAge: 0,
    currentLevel: 1,
    score: 0,
    currentQuestion: 0,
    correctAnswers: 0,
    totalQuestions: 10,
    questions: [],
    timerInterval: null,
    timeLeft: 0,
    timerDuration: 15, // Default start duration
    isWaiting: false // Prevent multiple submissions
};

// DOM Elements
const loginScreen = document.getElementById('loginScreen');
const gameScreen = document.getElementById('gameScreen');
const startBtn = document.getElementById('startBtn');
const playerNameInput = document.getElementById('playerName');
const playerAgeInput = document.getElementById('playerAge');
const questionText = document.getElementById('questionText');
const answerInput = document.getElementById('answerInput');
const submitBtn = document.getElementById('submitBtn');
const feedbackMessage = document.getElementById('feedbackMessage');
const displayName = document.getElementById('displayName');
const displayLevel = document.getElementById('displayLevel');
const displayScore = document.getElementById('displayScore');
const currentQuestionDisplay = document.getElementById('currentQuestion');
const progressFill = document.getElementById('progressFill');
const levelCompleteModal = document.getElementById('levelCompleteModal');
const nextLevelBtn = document.getElementById('nextLevelBtn');
const modalScore = document.getElementById('modalScore');
const modalCorrect = document.getElementById('modalCorrect');
const nextLevelNum = document.getElementById('nextLevelNum');
const timerFill = document.getElementById('timerFill');

// Event Listeners
startBtn.addEventListener('click', startGame);
submitBtn.addEventListener('click', () => !gameState.isWaiting && checkAnswer());
answerInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !gameState.isWaiting) {
        checkAnswer();
    }
});
nextLevelBtn.addEventListener('click', nextLevel);

// Start Game Function
function startGame() {
    const name = playerNameInput.value.trim();
    const age = parseInt(playerAgeInput.value);
    
    if (!name) {
        alert('Please enter your name first! 👨‍🚀');
        playerNameInput.focus();
        return;
    }
    
    if (!age || age < 3 || age > 15) {
        alert('Please enter a valid age (3-15 years) 🎂');
        playerAgeInput.focus();
        return;
    }
    
    gameState.playerName = name;
    gameState.playerAge = age;
    
    displayName.textContent = name;
    
    loginScreen.classList.remove('active');
    gameScreen.classList.add('active');
    
    generateQuestions();
    showQuestion();
}

// Timer Logic
function startTimer() {
    // Duration decreases as level increases, minimum 5 seconds
    gameState.timerDuration = Math.max(5, 15 - (gameState.currentLevel - 1));
    gameState.timeLeft = gameState.timerDuration;
    
    updateTimerUI();
    
    gameState.timerInterval = setInterval(() => {
        gameState.timeLeft -= 0.1;
        updateTimerUI();
        
        if (gameState.timeLeft <= 0) {
            stopTimer();
            handleTimeout();
        }
    }, 100);
}

function stopTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
}

function updateTimerUI() {
    const percentage = (gameState.timeLeft / gameState.timerDuration) * 100;
    timerFill.style.width = `${Math.max(0, percentage)}%`;
    
    // Change color based on time left
    if (percentage < 30) {
        timerFill.style.background = '#ef4444'; // Red
    } else if (percentage < 60) {
        timerFill.style.background = '#f59e0b'; // Amber
    } else {
        timerFill.style.background = '#10b981'; // Green
    }
}

function handleTimeout() {
    gameState.isWaiting = true;
    showFeedback("Time's Up! ⏰", 'wrong');
    
    gameState.currentQuestion++;
    
    setTimeout(() => {
        hideFeedback();
        gameState.isWaiting = false;
        showQuestion();
    }, 1500);
}

// Generate Questions Based on Level
function generateQuestions() {
    gameState.questions = [];
    
    for (let i = 0; i < gameState.totalQuestions; i++) {
        let question;
        
        if (gameState.currentLevel === 1) {
            question = generateAddition(10); // Easy addition
        } else if (gameState.currentLevel === 2) {
            question = Math.random() < 0.5 ? generateAddition(20) : generateSubtraction(15);
        } else if (gameState.currentLevel === 3) {
            const rand = Math.random();
            if (rand < 0.4) question = generateAddition(30);
            else if (rand < 0.7) question = generateSubtraction(25);
            else question = generateMultiplication(5);
        } else {
            const rand = Math.random();
            if (rand < 0.3) question = generateAddition(50);
            else if (rand < 0.5) question = generateSubtraction(40);
            else if (rand < 0.75) question = generateMultiplication(10);
            else question = generateDivision(50);
        }
        
        gameState.questions.push(question);
    }
}

function generateAddition(max) {
    const num1 = Math.floor(Math.random() * max) + 1;
    const num2 = Math.floor(Math.random() * max) + 1;
    return { text: `${num1} + ${num2}`, answer: num1 + num2 };
}

function generateSubtraction(max) {
    const num1 = Math.floor(Math.random() * max) + 5;
    const num2 = Math.floor(Math.random() * (num1 - 1)) + 1;
    return { text: `${num1} - ${num2}`, answer: num1 - num2 };
}

function generateMultiplication(max) {
    const num1 = Math.floor(Math.random() * max) + 1;
    const num2 = Math.floor(Math.random() * max) + 1;
    return { text: `${num1} × ${num2}`, answer: num1 * num2 };
}

function generateDivision(maxProduct) {
    const num2 = Math.floor(Math.random() * 10) + 1;
    const answer = Math.floor(Math.random() * (maxProduct / 10)) + 1;
    const num1 = num2 * answer;
    return { text: `${num1} ÷ ${num2}`, answer: answer };
}

// Show Current Question
function showQuestion() {
    if (gameState.currentQuestion >= gameState.totalQuestions) {
        showLevelComplete();
        return;
    }
    
    const question = gameState.questions[gameState.currentQuestion];
    questionText.textContent = `${question.text} = ?`;
    answerInput.value = '';
    answerInput.focus();
    
    currentQuestionDisplay.textContent = gameState.currentQuestion + 1;
    const progress = ((gameState.currentQuestion + 1) / gameState.totalQuestions) * 100;
    progressFill.style.width = `${progress}%`;
    
    startTimer();
}

// Check Answer
function checkAnswer() {
    stopTimer();
    const userAnswer = parseInt(answerInput.value);
    const correctAnswer = gameState.questions[gameState.currentQuestion].answer;
    
    if (isNaN(userAnswer)) {
        alert('Please enter a number! 🔢');
        answerInput.focus();
        startTimer(); // Resume timer if they hit submit without value
        return;
    }
    
    gameState.isWaiting = true;
    const isCorrect = userAnswer === correctAnswer;
    
    if (isCorrect) {
        gameState.correctAnswers++;
        gameState.score += 10;
        displayScore.textContent = gameState.score;
        showFeedback('Correct! 🌟', 'correct');
        createStarBurst();
    } else {
        showFeedback(`Oops! Result: ${correctAnswer} 💫`, 'wrong');
    }
    
    gameState.currentQuestion++;
    
    setTimeout(() => {
        hideFeedback();
        gameState.isWaiting = false;
        showQuestion();
    }, 1500);
}

// Show Feedback
function showFeedback(message, type) {
    feedbackMessage.textContent = message;
    feedbackMessage.className = `feedback-message show ${type}`;
}

function hideFeedback() {
    feedbackMessage.classList.remove('show');
}

// Show Level Complete Modal
function showLevelComplete() {
    modalScore.textContent = gameState.score;
    modalCorrect.textContent = gameState.correctAnswers;
    nextLevelNum.textContent = gameState.currentLevel + 1;
    
    levelCompleteModal.classList.add('show');
}

// Next Level
function nextLevel() {
    levelCompleteModal.classList.remove('show');
    
    gameState.currentLevel++;
    gameState.currentQuestion = 0;
    gameState.correctAnswers = 0;
    
    displayLevel.textContent = gameState.currentLevel;
    
    generateQuestions();
    showQuestion();
}

// Animations
function createStarBurst() {
    const colors = ['#fbbf24', '#0ea5e9', '#10b981', '#f59e0b'];
    for (let i = 0; i < 20; i++) {
        const star = document.createElement('div');
        star.style.position = 'fixed';
        star.style.left = '50%';
        star.style.top = '50%';
        star.style.width = '12px';
        star.style.height = '12px';
        star.style.borderRadius = '50%';
        star.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        star.style.pointerEvents = 'none';
        star.style.zIndex = '9999';
        star.style.boxShadow = `0 0 10px ${star.style.backgroundColor}`;
        
        document.body.appendChild(star);
        
        const angle = (Math.PI * 2 * i) / 20;
        const velocity = 8 + Math.random() * 8;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;
        
        let x = 0, y = 0;
        let opacity = 1;
        const animation = setInterval(() => {
            x += vx;
            y += vy;
            opacity -= 0.03;
            star.style.transform = `translate(${x}px, ${y}px)`;
            star.style.opacity = opacity;
            
            if (opacity <= 0) {
                clearInterval(animation);
                star.remove();
            }
        }, 16);
    }
}