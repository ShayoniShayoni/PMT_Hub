// Prompt Gallery JavaScript
console.log('Prompt Gallery loading...');

// State management
let currentView = 'community';
let allPrompts = [];
let myPrompts = [];
let favorites = [];
let filteredPrompts = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    console.log('Prompt Gallery ready!');
    initializePrompts();
    initializeModals();
    showCommunityPrompts();
});

// Data initialization
function initializePrompts() {
    // Load sample community prompts (in a real app, this would come from API)
    allPrompts = [
        {
            id: 1,
            title: "E-commerce User Story Generator",
            description: "Generate comprehensive user stories for e-commerce features with acceptance criteria and business value.",
            content: "Create a user story for [feature] in an e-commerce platform targeting [user type]. Include specific acceptance criteria focusing on [business goal] and measure success through [metrics].",
            category: "user-stories",
            difficulty: "beginner",
            tags: ["e-commerce", "user-stories", "acceptance-criteria"],
            author: "@sarah_pm",
            rating: 4.8,
            likes: 142,
            comments: 28,
            popularity: 85,
            isCommunity: true
        },
        {
            id: 2,
            title: "SWOT Analysis Framework",
            description: "Comprehensive SWOT analysis template for competitive positioning and strategic planning.",
            content: "Analyze [competitor] in the [industry] market. Create a detailed SWOT analysis covering their strengths, weaknesses, opportunities, and threats. Focus on [specific areas] and compare against [our product].",
            category: "competitive-analysis",
            difficulty: "intermediate",
            tags: ["swot", "competitive-analysis", "strategy"],
            author: "@mike_strategy",
            rating: 4.5,
            likes: 89,
            comments: 15,
            popularity: 72,
            isCommunity: true
        },
        {
            id: 3,
            title: "Product-Market Fit Assessment",
            description: "Evaluate product-market fit using multiple frameworks and data points for strategic decision making.",
            content: "Assess product-market fit for [product] in [market]. Analyze user feedback, retention metrics, NPS scores, and market demand. Provide actionable recommendations for improvement.",
            category: "product-strategy",
            difficulty: "advanced",
            tags: ["product-market-fit", "strategy", "metrics"],
            author: "@alex_growth",
            rating: 4.9,
            likes: 203,
            comments: 45,
            popularity: 95,
            isCommunity: true,
            isFavorite: true
        }
    ];

    // Load user's saved prompts from localStorage
    const savedPrompts = localStorage.getItem('myPrompts');
    if (savedPrompts) {
        myPrompts = JSON.parse(savedPrompts);
    }

    // Load user's favorites from localStorage
    const savedFavorites = localStorage.getItem('favorites');
    if (savedFavorites) {
        favorites = JSON.parse(savedFavorites);
        // Mark community prompts as favorites
        allPrompts.forEach(prompt => {
            if (favorites.includes(prompt.id)) {
                prompt.isFavorite = true;
            }
        });
    }

    filteredPrompts = [...allPrompts];
}

// View management
function showMyPrompts() {
    currentView = 'my';
    document.getElementById('section-title').textContent = 'My Prompts';
    document.getElementById('prompt-count').textContent = `${myPrompts.length} prompts`;
    
    updateActiveButton('my');
    displayPrompts(myPrompts);
}

function showCommunityPrompts() {
    currentView = 'community';
    document.getElementById('section-title').textContent = 'Community Prompts';
    document.getElementById('prompt-count').textContent = `${allPrompts.length} prompts`;
    
    updateActiveButton('community');
    displayPrompts(allPrompts);
}

function showFavorites() {
    currentView = 'favorites';
    const favoritePrompts = [...allPrompts, ...myPrompts].filter(p => p.isFavorite);
    document.getElementById('section-title').textContent = 'Favorite Prompts';
    document.getElementById('prompt-count').textContent = `${favoritePrompts.length} prompts`;
    
    updateActiveButton('favorites');
    displayPrompts(favoritePrompts);
}

function updateActiveButton(activeView) {
    const buttons = document.querySelectorAll('.action-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    // Add active class based on view (simplified for demo)
}

// Display prompts
function displayPrompts(prompts) {
    const grid = document.getElementById('prompts-grid');
    grid.innerHTML = '';

    prompts.forEach(prompt => {
        const card = createPromptCard(prompt);
        grid.appendChild(card);
    });

    // Add animation delay for staggered effect
    const cards = grid.querySelectorAll('.prompt-card');
    cards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
    });
}

function createPromptCard(prompt) {
    const card = document.createElement('div');
    card.className = 'prompt-card';
    card.setAttribute('data-category', prompt.category);
    card.setAttribute('data-difficulty', prompt.difficulty);
    card.setAttribute('data-popularity', prompt.popularity || 0);
    card.setAttribute('data-rating', prompt.rating || 0);

    const favoriteClass = prompt.isFavorite ? 'favorited' : '';
    
    card.innerHTML = `
        <div class="prompt-header">
            <div class="prompt-category">${formatCategory(prompt.category)}</div>
            <div class="prompt-actions">
                <button class="action-icon ${favoriteClass}" onclick="toggleFavorite(this, ${prompt.id})" title="Add to favorites">⭐</button>
                <button class="action-icon" onclick="copyPrompt(this, ${prompt.id})" title="Copy prompt">📋</button>
                <button class="action-icon" onclick="sharePrompt(this, ${prompt.id})" title="Share prompt">🔗</button>
            </div>
        </div>
        <h3 class="prompt-title">${prompt.title}</h3>
        <p class="prompt-description">${prompt.description}</p>
        <div class="prompt-preview">
            <code>${prompt.content}</code>
        </div>
        <div class="prompt-meta">
            <div class="prompt-stats">
                <span class="stat">⭐ ${prompt.rating || 'N/A'}</span>
                <span class="stat">👍 ${prompt.likes || 0}</span>
                <span class="stat">💬 ${prompt.comments || 0}</span>
            </div>
            <div class="prompt-author">${prompt.author || 'by me'}</div>
        </div>
        <div class="prompt-tags">
            ${prompt.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
        </div>
        <button class="use-prompt-btn" onclick="usePrompt(${prompt.id})">Use This Prompt</button>
    `;

    return card;
}

function formatCategory(category) {
    return category.split('-').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
}

// Search and filter functionality
function searchPrompts() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    const currentPrompts = getCurrentPrompts();
    
    filteredPrompts = currentPrompts.filter(prompt =>
        prompt.title.toLowerCase().includes(searchTerm) ||
        prompt.description.toLowerCase().includes(searchTerm) ||
        prompt.content.toLowerCase().includes(searchTerm) ||
        prompt.tags.some(tag => tag.toLowerCase().includes(searchTerm))
    );

    applyFilters();
}

function filterPrompts() {
    applyFilters();
}

function sortPrompts() {
    const sortBy = document.getElementById('sort-filter').value;
    
    filteredPrompts.sort((a, b) => {
        switch (sortBy) {
            case 'popular':
                return (b.popularity || 0) - (a.popularity || 0);
            case 'rating':
                return (b.rating || 0) - (a.rating || 0);
            case 'alphabetical':
                return a.title.localeCompare(b.title);
            case 'recent':
            default:
                return (b.id || 0) - (a.id || 0);
        }
    });

    displayPrompts(filteredPrompts);
}

function applyFilters() {
    const categoryFilter = document.getElementById('category-filter').value;
    const difficultyFilter = document.getElementById('difficulty-filter').value;
    
    let filtered = filteredPrompts;

    if (categoryFilter !== 'all') {
        filtered = filtered.filter(prompt => prompt.category === categoryFilter);
    }

    if (difficultyFilter !== 'all') {
        filtered = filtered.filter(prompt => prompt.difficulty === difficultyFilter);
    }

    document.getElementById('prompt-count').textContent = `${filtered.length} prompts`;
    displayPrompts(filtered);
}

function getCurrentPrompts() {
    switch (currentView) {
        case 'my':
            return myPrompts;
        case 'favorites':
            return [...allPrompts, ...myPrompts].filter(p => p.isFavorite);
        case 'community':
        default:
            return allPrompts;
    }
}

// Prompt actions
function toggleFavorite(button, promptId) {
    const prompt = findPromptById(promptId);
    if (!prompt) return;

    prompt.isFavorite = !prompt.isFavorite;
    button.classList.toggle('favorited');

    // Update favorites in localStorage
    if (prompt.isFavorite) {
        if (!favorites.includes(promptId)) {
            favorites.push(promptId);
        }
    } else {
        favorites = favorites.filter(id => id !== promptId);
    }

    localStorage.setItem('favorites', JSON.stringify(favorites));
    
    console.log(`Prompt ${promptId} ${prompt.isFavorite ? 'added to' : 'removed from'} favorites`);
}

function copyPrompt(button, promptId) {
    const prompt = findPromptById(promptId);
    if (!prompt) return;

    navigator.clipboard.writeText(prompt.content).then(() => {
        // Show feedback
        const originalText = button.innerHTML;
        button.innerHTML = '✅';
        setTimeout(() => {
            button.innerHTML = originalText;
        }, 1000);
        
        console.log(`Prompt ${promptId} copied to clipboard`);
    }).catch(err => {
        console.error('Failed to copy prompt:', err);
        alert('Failed to copy prompt to clipboard');
    });
}

function sharePrompt(button, promptId) {
    const prompt = findPromptById(promptId);
    if (!prompt) return;

    const shareUrl = `${window.location.origin}/prompt-gallery.html#prompt=${promptId}`;
    
    if (navigator.share) {
        navigator.share({
            title: prompt.title,
            text: prompt.description,
            url: shareUrl
        });
    } else {
        navigator.clipboard.writeText(shareUrl).then(() => {
            alert('Share link copied to clipboard!');
        });
    }
    
    console.log(`Prompt ${promptId} shared`);
}

function usePrompt(promptId) {
    const prompt = findPromptById(promptId);
    if (!prompt) return;

    // Set up the use prompt modal
    document.getElementById('use-prompt-title').textContent = `Use: ${prompt.title}`;
    document.getElementById('original-prompt').textContent = prompt.content;
    
    // Extract variables from the prompt
    setupVariablesForm(prompt.content);
    
    // Show modal
    showModal('use-prompt-modal');
    
    // Store current prompt for use
    window.currentPrompt = prompt;
    
    console.log(`Using prompt ${promptId}`);
}

function setupVariablesForm(promptContent) {
    const variablesContainer = document.getElementById('variables-form');
    const variables = extractVariables(promptContent);
    
    variablesContainer.innerHTML = '';
    
    variables.forEach(variable => {
        const inputDiv = document.createElement('div');
        inputDiv.className = 'variable-input';
        
        inputDiv.innerHTML = `
            <label for="var-${variable}">${variable.replace(/[_-]/g, ' ')}</label>
            <input type="text" id="var-${variable}" placeholder="Enter ${variable}" oninput="updateGeneratedPrompt()">
        `;
        
        variablesContainer.appendChild(inputDiv);
    });
    
    // Initial generation
    updateGeneratedPrompt();
}

function extractVariables(content) {
    const matches = content.match(/\[([^\]]+)\]/g);
    if (!matches) return [];
    
    return [...new Set(matches.map(match => match.slice(1, -1)))];
}

function updateGeneratedPrompt() {
    if (!window.currentPrompt) return;
    
    let generatedContent = window.currentPrompt.content;
    const variables = extractVariables(generatedContent);
    
    variables.forEach(variable => {
        const input = document.getElementById(`var-${variable}`);
        if (input && input.value.trim()) {
            generatedContent = generatedContent.replace(
                new RegExp(`\\[${variable}\\]`, 'g'),
                input.value.trim()
            );
        }
    });
    
    document.getElementById('generated-prompt').textContent = generatedContent;
}

// Utility functions
function findPromptById(id) {
    return [...allPrompts, ...myPrompts].find(p => p.id === id);
}

function copyGeneratedPrompt() {
    const generatedPrompt = document.getElementById('generated-prompt').textContent;
    
    navigator.clipboard.writeText(generatedPrompt).then(() => {
        alert('Generated prompt copied to clipboard!');
    }).catch(err => {
        console.error('Failed to copy:', err);
        alert('Failed to copy prompt');
    });
}

function saveAsNewPrompt() {
    const generatedPrompt = document.getElementById('generated-prompt').textContent;
    
    // Pre-fill the save form
    document.getElementById('prompt-content-input').value = generatedPrompt;
    document.getElementById('prompt-title-input').value = `Custom ${window.currentPrompt.title}`;
    
    // Close use modal and show save modal
    closeModal('use-prompt-modal');
    showModal('save-prompt-modal');
}

function useInToolkit() {
    const generatedPrompt = document.getElementById('generated-prompt').textContent;
    
    // In a real implementation, this would open the appropriate toolkit with the prompt
    alert(`This would open the relevant PM toolkit tool with your customized prompt:\n\n"${generatedPrompt}"\n\nFor now, the prompt has been copied to your clipboard.`);
    
    navigator.clipboard.writeText(generatedPrompt);
    closeModal('use-prompt-modal');
}

// Modal management
function initializeModals() {
    document.getElementById('save-prompt-form').addEventListener('submit', handleSavePrompt);
    
    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            closeModal(event.target.id);
        }
    });
}

function showSavePromptModal() {
    showModal('save-prompt-modal');
}

function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Reset forms
        const form = modal.querySelector('form');
        if (form) {
            form.reset();
        }
    }
}

function handleSavePrompt(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const newPrompt = {
        id: Date.now(), // Simple ID generation
        title: formData.get('promptTitle'),
        description: formData.get('promptDescription'),
        content: formData.get('promptContent'),
        category: formData.get('promptCategory'),
        difficulty: formData.get('promptDifficulty'),
        tags: formData.get('promptTags').split(',').map(tag => tag.trim()).filter(tag => tag),
        author: 'by me',
        rating: null,
        likes: 0,
        comments: 0,
        isCommunity: formData.get('shareCommunity') === 'on',
        createdAt: new Date().toISOString()
    };
    
    // Add to my prompts
    myPrompts.unshift(newPrompt);
    
    // Save to localStorage
    localStorage.setItem('myPrompts', JSON.stringify(myPrompts));
    
    // If sharing with community, add to community prompts (in real app, this would be an API call)
    if (newPrompt.isCommunity) {
        allPrompts.unshift(newPrompt);
    }
    
    closeModal('save-prompt-modal');
    
    // Show success and update view
    alert('Prompt saved successfully!');
    
    if (currentView === 'my' || newPrompt.isCommunity) {
        // Refresh current view
        switch (currentView) {
            case 'my':
                showMyPrompts();
                break;
            case 'community':
                showCommunityPrompts();
                break;
            case 'favorites':
                showFavorites();
                break;
        }
    }
    
    console.log('New prompt saved:', newPrompt);
}

console.log('Prompt Gallery JavaScript loaded successfully!');
