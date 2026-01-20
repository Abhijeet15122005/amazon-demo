// DOM Elements
const sourceText = document.getElementById('sourceText');
const targetText = document.getElementById('targetText');
const sourceLang = document.getElementById('sourceLang');
const targetLang = document.getElementById('targetLang');
const translateBtn = document.getElementById('translateBtn');
const swapBtn = document.getElementById('swapLanguages');
const clearInputBtn = document.getElementById('clearInput');
const copyOutputBtn = document.getElementById('copyOutput');
const speakInputBtn = document.getElementById('speakInput');
const speakOutputBtn = document.getElementById('speakOutput');
const charCount = document.getElementById('charCount');
const loadingIndicator = document.getElementById('loadingIndicator');
const errorMessage = document.getElementById('errorMessage');

// Language code mapping
const languageNames = {
    'auto': 'Auto Detect',
    'en': 'English',
    'es': 'Spanish',
    'fr': 'French',
    'de': 'German',
    'it': 'Italian',
    'pt': 'Portuguese',
    'ru': 'Russian',
    'ja': 'Japanese',
    'ko': 'Korean',
    'zh': 'Chinese',
    'ar': 'Arabic',
    'hi': 'Hindi',
    'nl': 'Dutch',
    'pl': 'Polish',
    'tr': 'Turkish',
    'sv': 'Swedish',
    'da': 'Danish',
    'fi': 'Finnish',
    'no': 'Norwegian',
    'cs': 'Czech',
    'ro': 'Romanian',
    'hu': 'Hungarian',
    'el': 'Greek',
    'th': 'Thai',
    'vi': 'Vietnamese',
    'id': 'Indonesian',
    'he': 'Hebrew',
    'uk': 'Ukrainian'
};

// Initialize
let debounceTimer;

// Character count update
sourceText.addEventListener('input', () => {
    const count = sourceText.value.length;
    charCount.textContent = count.toLocaleString();
    
    // Auto-translate on typing (debounced)
    clearTimeout(debounceTimer);
    if (sourceText.value.trim() && sourceText.value.length > 0) {
        debounceTimer = setTimeout(() => {
            if (sourceText.value.trim()) {
                translate();
            }
        }, 1000); // Wait 1 second after user stops typing
    } else {
        targetText.value = '';
    }
});

// Translate function
async function translate() {
    const text = sourceText.value.trim();
    
    if (!text) {
        targetText.value = '';
        hideError();
        return;
    }

    // Don't translate if source and target are the same
    if (sourceLang.value === targetLang.value && sourceLang.value !== 'auto') {
        targetText.value = text;
        return;
    }

    showLoading();
    hideError();

    try {
        let sourceLangCode = sourceLang.value;
        
        // Auto-detect language if needed
        if (sourceLangCode === 'auto') {
            sourceLangCode = await detectLanguage(text);
        }

        const targetLangCode = targetLang.value;

        // Use MyMemory Translation API
        const response = await fetch(
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLangCode}|${targetLangCode}`
        );

        if (!response.ok) {
            throw new Error('Translation service unavailable');
        }

        const data = await response.json();

        if (data.responseStatus === 200) {
            targetText.value = data.responseData.translatedText;
            targetText.classList.add('success-animation');
            setTimeout(() => {
                targetText.classList.remove('success-animation');
            }, 500);
        } else {
            throw new Error(data.responseStatus === 403 ? 'Rate limit exceeded. Please try again later.' : 'Translation failed');
        }
    } catch (error) {
        console.error('Translation error:', error);
        showError(error.message || 'Failed to translate. Please check your connection and try again.');
        targetText.value = '';
    } finally {
        hideLoading();
    }
}

// Language detection using a simple heuristic (can be improved)
async function detectLanguage(text) {
    // Simple detection: check if text contains characters from specific scripts
    // For a more accurate detection, you could use a language detection API
    const sample = text.substring(0, 100).toLowerCase();
    
    // Check for common language patterns
    if (/[\u4e00-\u9fff]/.test(text)) return 'zh'; // Chinese
    if (/[\u3040-\u309f\u30a0-\u30ff]/.test(text)) return 'ja'; // Japanese
    if (/[\uac00-\ud7a3]/.test(text)) return 'ko'; // Korean
    if (/[\u0600-\u06ff]/.test(text)) return 'ar'; // Arabic
    if (/[\u0590-\u05ff]/.test(text)) return 'he'; // Hebrew
    if (/[\u0400-\u04ff]/.test(text)) return 'ru'; // Russian/Cyrillic
    
    // For other languages, try to detect common words
    const commonWords = {
        'en': ['the', 'and', 'is', 'are', 'was', 'were', 'this', 'that', 'with', 'from'],
        'es': ['el', 'la', 'de', 'que', 'y', 'en', 'un', 'es', 'se', 'no'],
        'fr': ['le', 'de', 'et', 'à', 'un', 'il', 'être', 'et', 'en', 'avoir'],
        'de': ['der', 'die', 'und', 'in', 'den', 'von', 'zu', 'das', 'mit', 'sich'],
        'it': ['il', 'di', 'che', 'e', 'la', 'a', 'un', 'per', 'è', 'in'],
        'pt': ['o', 'de', 'e', 'do', 'da', 'em', 'um', 'para', 'é', 'com'],
        'hi': ['की', 'के', 'है', 'में', 'को', 'से', 'पर', 'यह', 'वह', 'और'],
        'nl': ['de', 'het', 'en', 'van', 'een', 'in', 'op', 'te', 'voor', 'is'],
        'pl': ['i', 'w', 'na', 'z', 'do', 'się', 'że', 'o', 'po', 'od'],
        'tr': ['ve', 'bir', 'bu', 'için', 'ile', 'olan', 'da', 'de', 'ki', 'gibi'],
        'sv': ['och', 'i', 'att', 'det', 'som', 'på', 'är', 'av', 'för', 'med'],
        'da': ['og', 'i', 'at', 'det', 'som', 'på', 'er', 'af', 'for', 'med'],
        'fi': ['ja', 'on', 'se', 'että', 'tämä', 'hän', 'oli', 'mutta', 'kun', 'ei'],
        'no': ['og', 'i', 'at', 'det', 'som', 'på', 'er', 'av', 'for', 'med'],
        'cs': ['a', 'v', 'se', 'na', 'je', 'že', 's', 'do', 'pro', 'z'],
        'ro': ['și', 'în', 'de', 'la', 'cu', 'este', 'că', 'pe', 'un', 'o'],
        'hu': ['és', 'a', 'az', 'hogy', 'van', 'egy', 'meg', 'is', 'mint', 'már'],
        'el': ['και', 'το', 'της', 'του', 'από', 'για', 'είναι', 'σε', 'μια', 'που'],
        'th': ['และ', 'ที่', 'ใน', 'เป็น', 'จะ', 'ได้', 'มี', 'เป็น', 'ของ', 'กับ'],
        'vi': ['và', 'của', 'trong', 'là', 'một', 'với', 'được', 'cho', 'từ', 'có'],
        'id': ['dan', 'di', 'yang', 'dari', 'dengan', 'untuk', 'adalah', 'pada', 'sebagai', 'ini'],
        'uk': ['і', 'в', 'на', 'з', 'до', 'що', 'для', 'як', 'від', 'про']
    };

    let maxMatches = 0;
    let detectedLang = 'en'; // Default to English

    for (const [lang, words] of Object.entries(commonWords)) {
        let matches = 0;
        for (const word of words) {
            if (sample.includes(word)) {
                matches++;
            }
        }
        if (matches > maxMatches) {
            maxMatches = matches;
            detectedLang = lang;
        }
    }

    return detectedLang;
}

// Swap languages
swapBtn.addEventListener('click', () => {
    const tempLang = sourceLang.value;
    const tempText = sourceText.value;

    sourceLang.value = targetLang.value;
    targetLang.value = tempLang === 'auto' ? 'en' : tempLang;
    
    sourceText.value = targetText.value;
    targetText.value = tempText;

    // Update character count
    charCount.textContent = sourceText.value.length.toLocaleString();

    // Translate if there's text
    if (sourceText.value.trim()) {
        translate();
    }

    // Animate swap button
    swapBtn.style.transform = 'rotate(180deg)';
    setTimeout(() => {
        swapBtn.style.transform = '';
    }, 300);
});

// Clear input
clearInputBtn.addEventListener('click', () => {
    sourceText.value = '';
    targetText.value = '';
    charCount.textContent = '0';
    hideError();
    sourceText.focus();
});

// Copy output
copyOutputBtn.addEventListener('click', async () => {
    if (!targetText.value.trim()) {
        return;
    }

    try {
        await navigator.clipboard.writeText(targetText.value);
        
        // Visual feedback
        const originalHTML = copyOutputBtn.innerHTML;
        copyOutputBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
        `;
        copyOutputBtn.style.color = 'var(--success-color)';
        
        setTimeout(() => {
            copyOutputBtn.innerHTML = originalHTML;
            copyOutputBtn.style.color = '';
        }, 2000);
    } catch (err) {
        console.error('Failed to copy:', err);
        showError('Failed to copy to clipboard');
    }
});

// Text-to-speech for input
speakInputBtn.addEventListener('click', () => {
    const text = sourceText.value.trim();
    if (!text) return;

    const lang = sourceLang.value === 'auto' ? 'en' : sourceLang.value;
    speakText(text, lang);
});

// Text-to-speech for output
speakOutputBtn.addEventListener('click', () => {
    const text = targetText.value.trim();
    if (!text) return;

    speakText(text, targetLang.value);
});

function speakText(text, lang) {
    if ('speechSynthesis' in window) {
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 1;

        utterance.onstart = () => {
            speakInputBtn.disabled = true;
            speakOutputBtn.disabled = true;
        };

        utterance.onend = () => {
            speakInputBtn.disabled = false;
            speakOutputBtn.disabled = false;
        };

        utterance.onerror = () => {
            speakInputBtn.disabled = false;
            speakOutputBtn.disabled = false;
            showError('Text-to-speech not available for this language');
        };

        window.speechSynthesis.speak(utterance);
    } else {
        showError('Text-to-speech is not supported in your browser');
    }
}

// Translate button click
translateBtn.addEventListener('click', translate);

// Enter key shortcut (Ctrl/Cmd + Enter to translate)
sourceText.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        translate();
    }
});

// Show/hide loading
function showLoading() {
    loadingIndicator.classList.add('active');
    translateBtn.disabled = true;
}

function hideLoading() {
    loadingIndicator.classList.remove('active');
    translateBtn.disabled = false;
}

// Show/hide error
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('active');
    setTimeout(() => {
        hideError();
    }, 5000);
}

function hideError() {
    errorMessage.classList.remove('active');
}

// Prevent same language selection
sourceLang.addEventListener('change', () => {
    if (sourceLang.value === targetLang.value && sourceLang.value !== 'auto') {
        // Auto-switch target language
        const options = Array.from(targetLang.options);
        const availableOption = options.find(opt => opt.value !== sourceLang.value);
        if (availableOption) {
            targetLang.value = availableOption.value;
        }
    }
    
    if (sourceText.value.trim()) {
        translate();
    }
});

targetLang.addEventListener('change', () => {
    if (sourceLang.value === targetLang.value && sourceLang.value !== 'auto') {
        // Auto-switch source language
        const options = Array.from(sourceLang.options);
        const availableOption = options.find(opt => opt.value !== targetLang.value && opt.value !== 'auto');
        if (availableOption) {
            sourceLang.value = availableOption.value;
        }
    }
    
    if (sourceText.value.trim()) {
        translate();
    }
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    sourceText.focus();
    
    // Check if browser supports speech synthesis
    if (!('speechSynthesis' in window)) {
        speakInputBtn.style.opacity = '0.5';
        speakOutputBtn.style.opacity = '0.5';
        speakInputBtn.title = 'Text-to-speech not supported';
        speakOutputBtn.title = 'Text-to-speech not supported';
    }
});
