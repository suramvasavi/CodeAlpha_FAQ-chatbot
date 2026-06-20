const faqDataset = [
    {
        question: "What are the requirements to successfully pass and complete the internship?",
        answer: "To qualify for your internship completion certificate, you must successfully complete a minimum of either two or three tasks assigned from your technical track list."
    },
    {
        question: "Where do I submit my completed internship projects?",
        answer: "A dedicated submission form link will be shared within your official respective WhatsApp groups. You must fill out that form to officially log your project codes."
    },
    {
        question: "Is there an issue if I only submit a single task?",
        answer: "Yes, submitting only one task will mark your internship profile as incomplete, and completion credentials or certificates will not be issued."
    },
    {
        question: "How do I share my project work on LinkedIn?",
        answer: "You should upload your codebase directly to a public GitHub repository, record a video explanation or live demo of your project running, and post it to LinkedIn while tagging @CodeAlpha."
    },
    {
        question: "What perks do I receive upon successfully wrapping up the program?",
        answer: "Perks include a verified Completion Certificate, an Internship Offer Letter, a unique ID credential, resume assistance, and a potential Letter of Recommendation for top performers."
    },
    {
        question: "What are the names of the available tasks in the AI track?",
        answer: "The AI track contains 4 assignments: Task 1 (Language Translation Tool), Task 2 (Chatbot for FAQs), Task 3 (Music Generation with AI), and Task 4 (Object Detection and Tracking)."
    }
];

function preprocessText(text) {
    return text.toLowerCase()
               .replace(/[^\w\s]/g, '')
               .split(/\s+/)
               .filter(word => word.length > 0);
}

function buildTermFrequencyMap(tokens) {
    const frequencyMap = {};
    tokens.forEach(token => {
        frequencyMap[token] = (frequencyMap[token] || 0) + 1;
    });
    return frequencyMap;
}

function calculateCosineSimilarity(vectorA, vectorB) {
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    const completeVocabulary = new Set([...Object.keys(vectorA), ...Object.keys(vectorB)]);

    completeVocabulary.forEach(term => {
        const valA = vectorA[term] || 0;
        const valB = vectorB[term] || 0;
        
        dotProduct += valA * valB;
        magnitudeA += valA * valA;
        magnitudeB += valB * valB;
    });

    if (magnitudeA === 0 || magnitudeB === 0) return 0;
    return dotProduct / (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
}

function getBestFAQResponse(userQuery) {
    const userTokens = preprocessText(userQuery);
    if (userTokens.length === 0) return "Please enter a valid question so I can assist you!";

    const userVector = buildTermFrequencyMap(userTokens);
    let supremeMatchScore = -1;
    let bestMatchedAnswer = "";

    faqDataset.forEach(item => {
        const targetTokens = preprocessText(item.question);
        const targetVector = buildTermFrequencyMap(targetTokens);
        const currentSimilarityScore = calculateCosineSimilarity(userVector, targetVector);
        
        if (currentSimilarityScore > supremeMatchScore) {
            supremeMatchScore = currentSimilarityScore;
            bestMatchedAnswer = item.answer;
        }
    });

    const similarityConfidenceThreshold = 0.20;
    if (supremeMatchScore < similarityConfidenceThreshold) {
        return "I am sorry, I couldn't find an exact match for that question. Could you try rephrasing or asking about completion criteria, submission steps, or project perks?";
    }

    return bestMatchedAnswer;
}

const chatBox = document.getElementById('chatBox');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');

function appendMessageElement(text, sender) {
    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const wrapper = document.createElement('div');
    wrapper.classList.add('msg-wrapper', sender);
    
    wrapper.innerHTML = `
        <div class="msg-bubble">${text}</div>
        <div class="msg-meta">${sender === 'user' ? 'You' : 'Bot'} • ${currentTime}</div>
    `;
    
    chatBox.appendChild(wrapper);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function handleUserMessagePipeline() {
    const question = userInput.value.trim();
    if (!question) return;

    appendMessageElement(question, 'user');
    userInput.value = '';

    setTimeout(() => {
        const structuralAIAnswer = getBestFAQResponse(question);
        appendMessageElement(structuralAIAnswer, 'bot');
    }, 400);
}

sendBtn.addEventListener('click', handleUserMessagePipeline);
userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleUserMessagePipeline();
});