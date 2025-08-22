class UserPersonaChat {
    constructor() {
        this.form = document.getElementById('persona-form');
        this.personaFormSection = document.getElementById('persona-form-section');
        this.personaDisplaySection = document.getElementById('persona-display-section');
        this.chatSection = document.getElementById('chat-section');
        this.generateBtn = document.getElementById('generate-persona-btn');
        this.editPersonaBtn = document.getElementById('edit-persona-btn');
        this.startChatBtn = document.getElementById('start-chat-btn');
        this.backToPersonaBtn = document.getElementById('back-to-persona-btn');
        this.chatInput = document.getElementById('chat-input');
        this.sendBtn = document.getElementById('send-message-btn');
        this.chatMessages = document.getElementById('chat-messages');
        
        this.currentPersona = null;
        this.chatHistory = [];
        
        // Persona response templates based on traits and domain
        this.responseTemplates = {
            greeting: [
                "Hi there! I'm {name}. I'm happy to chat with you about my work and challenges.",
                "Hello! I'm {name}, nice to meet you. Feel free to ask me anything about my day-to-day experience.",
                "Hey! {name} here. I'd love to share my perspective on {domain} and how I work."
            ],
            frustration: {
                'Detail-oriented': "The most frustrating part is when I don't have enough information to make proper decisions. I need all the details to do my job well.",
                'Fast-paced': "Honestly, it's the slow processes that kill me. I need things to move quickly, but sometimes the systems just can't keep up.",
                'Collaborative': "It's frustrating when I can't easily share information with my team or when communication breaks down.",
                'Tech-savvy': "When the technology doesn't work as expected or when I have to use outdated tools - it really slows me down.",
                'Analytical': "The lack of proper data and insights. I need to understand the why behind everything, but sometimes the information just isn't there.",
                'Curious': "When I hit dead ends and can't explore further or learn more about something that interests me."
            },
            solutions: {
                'E-commerce': "Better inventory management, personalized customer insights, and streamlined checkout processes would make a huge difference.",
                'SaaS': "More automation, better integrations between tools, and clearer analytics would help me work more efficiently.",
                'Healthcare': "Secure patient data access, better communication tools, and streamlined workflows would improve everything.",
                'Education': "Interactive learning tools, better progress tracking, and personalized content would be game-changers.",
                'FinTech': "Real-time data, better security features, and more intuitive interfaces would solve most of my problems.",
                'Entertainment': "Better content discovery, personalized recommendations, and seamless streaming would be perfect.",
                'Productivity': "Task automation, better collaboration tools, and smart prioritization would make my life easier.",
                'Social Media': "Better content management, analytics, and community building tools would help me connect better.",
                'Travel': "Real-time updates, better booking management, and personalized recommendations would improve my experience.",
                'Food & Delivery': "Faster ordering, better tracking, and personalized suggestions would make everything smoother."
            },
            features: {
                'Detail-oriented': "I'd prioritize comprehensive reporting, detailed analytics, and thorough documentation features.",
                'Fast-paced': "Speed and efficiency features are key - quick actions, shortcuts, and streamlined workflows.",
                'Collaborative': "Team features, shared workspaces, and communication tools would be my top priorities.",
                'Tech-savvy': "Advanced features, integrations, APIs, and customization options are what I care about most.",
                'Analytical': "Data visualization, advanced analytics, and reporting capabilities would be essential.",
                'Curious': "Learning resources, help documentation, and exploration features would keep me engaged."
            }
        };
        
        this.init();
    }
    
    init() {
        this.bindEvents();
    }
    
    bindEvents() {
        // Form submission
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.generatePersona();
        });
        
        // Navigation buttons
        this.editPersonaBtn.addEventListener('click', () => this.editPersona());
        this.startChatBtn.addEventListener('click', () => this.startChat());
        this.backToPersonaBtn.addEventListener('click', () => this.backToPersona());
        
        // Chat functionality
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
        
        // Quick questions
        document.querySelectorAll('.quick-question').forEach(btn => {
            btn.addEventListener('click', () => {
                const question = btn.dataset.question;
                this.chatInput.value = question;
                this.sendMessage();
            });
        });
        
        // Export chat
        document.getElementById('export-chat-btn').addEventListener('click', () => this.exportChat());
        
        // New question
        document.getElementById('new-question-btn').addEventListener('click', () => this.generateNewQuestion());
    }
    
    generatePersona() {
        const formData = this.getFormData();
        
        if (!this.validateForm(formData)) {
            return;
        }
        
        this.setLoadingState(true);
        
        // Simulate API processing
        setTimeout(() => {
            this.currentPersona = this.createPersona(formData);
            this.displayPersona(this.currentPersona);
            this.setLoadingState(false);
            this.showPersonaSection();
        }, 2000);
    }
    
    getFormData() {
        const interests = Array.from(document.querySelectorAll('input[name="interests"]:checked'))
            .map(input => input.value);
        
        const traits = Array.from(document.querySelectorAll('input[name="traits"]:checked'))
            .map(input => input.value);
        
        return {
            personaName: document.getElementById('persona-name').value.trim(),
            uniqueIdentifier: document.getElementById('unique-identifier').value.trim(),
            age: document.getElementById('age').value,
            jobTitle: document.getElementById('job-title').value.trim(),
            location: document.getElementById('location').value.trim(),
            interests: interests,
            goals: document.getElementById('goals').value.trim(),
            painPoints: document.getElementById('pain-points').value.trim(),
            traits: traits,
            productDomain: document.getElementById('product-domain').value
        };
    }
    
    validateForm(formData) {
        if (!formData.personaName) {
            this.showToast('Please enter a persona name.', 'error');
            return false;
        }
        
        if (!formData.productDomain) {
            this.showToast('Please select a product domain.', 'error');
            return false;
        }
        
        if (!formData.goals) {
            this.showToast('Please describe the persona\'s goals.', 'error');
            return false;
        }
        
        return true;
    }
    
    createPersona(formData) {
        // Generate additional persona details
        const userJourney = this.generateUserJourney(formData);
        const quotes = this.generateQuotes(formData);
        const scenarios = this.generateScenarios(formData);
        
        return {
            ...formData,
            userJourney,
            quotes,
            scenarios,
            avatar: this.generateAvatar(formData.personaName),
            createdAt: new Date().toLocaleDateString()
        };
    }
    
    generateUserJourney(formData) {
        const journeyTemplates = {
            'E-commerce': [
                'Discovers product need through browsing or recommendations',
                'Researches products and compares options',
                'Reads reviews and checks ratings',
                'Makes purchase decision',
                'Completes checkout process',
                'Tracks order and awaits delivery',
                'Receives product and evaluates satisfaction'
            ],
            'SaaS': [
                'Identifies business need or problem',
                'Researches and evaluates solutions',
                'Signs up for trial or demo',
                'Tests key features and functionality',
                'Integrates with existing tools',
                'Trains team and implements workflows',
                'Monitors usage and measures ROI'
            ],
            'Healthcare': [
                'Recognizes health concern or need',
                'Seeks information and resources',
                'Schedules appointment or consultation',
                'Receives care or treatment',
                'Follows treatment plan',
                'Monitors progress and outcomes',
                'Maintains ongoing care relationship'
            ]
        };
        
        return journeyTemplates[formData.productDomain] || journeyTemplates['SaaS'];
    }
    
    generateQuotes(formData) {
        const quotes = [];
        
        if (formData.traits.includes('Detail-oriented')) {
            quotes.push("I need to understand every aspect before making a decision.");
        }
        
        if (formData.traits.includes('Fast-paced')) {
            quotes.push("Time is money - I need solutions that work quickly.");
        }
        
        if (formData.traits.includes('Collaborative')) {
            quotes.push("The best results come from working together as a team.");
        }
        
        // Add domain-specific quotes
        const domainQuotes = {
            'E-commerce': "I want a smooth shopping experience without any friction.",
            'SaaS': "The tool should make my work easier, not more complicated.",
            'Healthcare': "Patient care is my top priority - everything else is secondary."
        };
        
        if (domainQuotes[formData.productDomain]) {
            quotes.push(domainQuotes[formData.productDomain]);
        }
        
        return quotes.length > 0 ? quotes : ["I'm always looking for ways to improve and be more effective."];
    }
    
    generateScenarios(formData) {
        const scenarioTemplates = {
            'E-commerce': `${formData.personaName} browses the online store during lunch break, looking for a specific product. They use filters to narrow down options and read customer reviews before making a purchase decision.`,
            'SaaS': `${formData.personaName} logs into the platform first thing in the morning to check team progress and update project statuses. They use the dashboard to prioritize tasks for the day.`,
            'Healthcare': `${formData.personaName} accesses patient records before appointments to review medical history and prepare treatment plans. They need quick access to critical information.`
        };
        
        return [
            scenarioTemplates[formData.productDomain] || `${formData.personaName} uses the product to accomplish their daily goals efficiently.`,
            `During busy periods, ${formData.personaName} relies on quick actions and shortcuts to maintain productivity.`,
            `When encountering issues, ${formData.personaName} prefers clear guidance and support to resolve problems quickly.`
        ];
    }
    
    generateAvatar(name) {
        return name.charAt(0).toUpperCase();
    }
    
    displayPersona(persona) {
        const personaCard = document.getElementById('persona-card');
        
        personaCard.innerHTML = `
            <div class=\"persona-header\">
                <div class=\"persona-avatar\">${persona.avatar}</div>
                <div class=\"persona-basic-info\">
                    <h3>${persona.personaName}</h3>
                    <div class=\"identifier\">${persona.uniqueIdentifier || 'The ' + persona.jobTitle}</div>
                    <div class=\"demographics\">
                        ${persona.age ? persona.age + ' years old' : ''} 
                        ${persona.jobTitle ? '• ' + persona.jobTitle : ''} 
                        ${persona.location ? '• ' + persona.location : ''}
                    </div>
                </div>
            </div>
            
            <div class=\"persona-content\">
                <div class=\"persona-section\">
                    <h4>🎯 Goals</h4>
                    <p>${persona.goals}</p>
                </div>
                
                <div class=\"persona-section\">
                    <h4>⚠️ Pain Points</h4>
                    <p>${persona.painPoints || 'No specific pain points identified.'}</p>
                </div>
                
                <div class=\"persona-section\">
                    <h4>🎯 Interests</h4>
                    <div class=\"interests-tags\">
                        ${persona.interests.map(interest => `<span class=\"interest-tag\">${interest}</span>`).join('')}
                    </div>
                </div>
                
                <div class=\"persona-section\">
                    <h4>🧬 Behavioral Traits</h4>
                    <div class=\"interests-tags\">
                        ${persona.traits.map(trait => `<span class=\"trait-tag\">${trait}</span>`).join('')}
                    </div>
                </div>
                
                <div class=\"persona-section\">
                    <h4>🛤️ User Journey</h4>
                    <ul>
                        ${persona.userJourney.map(step => `<li>${step}</li>`).join('')}
                    </ul>
                </div>
                
                <div class=\"persona-section\">
                    <h4>💬 Key Quotes</h4>
                    <ul>
                        ${persona.quotes.map(quote => `<li>\"${quote}\"</li>`).join('')}
                    </ul>
                </div>
                
                <div class=\"persona-section\">
                    <h4>🎬 Usage Scenarios</h4>
                    <ul>
                        ${persona.scenarios.map(scenario => `<li>${scenario}</li>`).join('')}
                    </ul>
                </div>
                
                <div class=\"persona-section\">
                    <h4>🏢 Product Domain</h4>
                    <p>${persona.productDomain}</p>
                </div>
            </div>
        `;
    }
    
    showPersonaSection() {
        this.personaFormSection.style.display = 'none';
        this.personaDisplaySection.style.display = 'block';
        this.personaDisplaySection.classList.add('fade-in');
        
        setTimeout(() => {
            this.personaDisplaySection.classList.remove('fade-in');
        }, 600);
    }
    
    editPersona() {
        this.personaDisplaySection.style.display = 'none';
        this.personaFormSection.style.display = 'block';
        this.chatSection.style.display = 'none';
    }
    
    startChat() {
        this.personaDisplaySection.style.display = 'none';
        this.chatSection.style.display = 'block';
        this.chatSection.classList.add('fade-in');
        
        // Set chat persona name
        document.getElementById('chat-persona-name').textContent = this.currentPersona.personaName;
        
        // Initialize chat with greeting
        this.initializeChat();
        
        setTimeout(() => {
            this.chatSection.classList.remove('fade-in');
        }, 600);
    }
    
    backToPersona() {
        this.chatSection.style.display = 'none';
        this.personaDisplaySection.style.display = 'block';
    }
    
    initializeChat() {
        this.chatHistory = [];
        this.chatMessages.innerHTML = '';
        
        // Add greeting message
        const greeting = this.generatePersonaResponse('greeting');
        this.addChatMessage(greeting, 'persona');
    }
    
    sendMessage() {
        const message = this.chatInput.value.trim();
        if (!message) return;
        
        // Add user message
        this.addChatMessage(message, 'user');
        this.chatInput.value = '';
        
        // Generate persona response
        setTimeout(() => {
            const response = this.generatePersonaResponse('question', message);
            this.addChatMessage(response, 'persona');
        }, 1000);
    }
    
    addChatMessage(message, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${sender}`;
        
        const avatar = sender === 'user' ? 'U' : this.currentPersona.avatar;
        const avatarClass = sender === 'user' ? 'user' : 'persona';
        
        // Add context indicator for persona responses that reference previous conversation
        let contextIndicator = '';
        if (sender === 'persona' && this.chatHistory.length > 2) {
            const lowerMessage = message.toLowerCase();
            if (lowerMessage.includes('earlier') || lowerMessage.includes('discussed') || lowerMessage.includes('mentioned') || lowerMessage.includes('ties back')) {
                contextIndicator = '<div class="context-indicator">💭 Remembering our conversation</div>';
            }
        }
        
        messageDiv.innerHTML = `
            <div class=\"message-avatar ${avatarClass}\">${avatar}</div>
            <div class=\"message-content\">
                ${contextIndicator}
                <div class=\"message-text\">${message}</div>
                <div class=\"message-time\">${new Date().toLocaleTimeString()}</div>
            </div>
        `;
        
        this.chatMessages.appendChild(messageDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        
        // Add to chat history
        this.chatHistory.push({ message, sender, timestamp: new Date() });
        
        // Update quick questions based on conversation context
        this.updateQuickQuestions();
    }
    
    generatePersonaResponse(type, userMessage = '') {
        const persona = this.currentPersona;
        
        if (type === 'greeting') {
            const template = this.responseTemplates.greeting[Math.floor(Math.random() * this.responseTemplates.greeting.length)];
            return template
                .replace('{name}', persona.personaName)
                .replace('{domain}', persona.productDomain);
        }
        
        if (type === 'question') {
            // Analyze the user message with better context understanding
            return this.generateContextualResponse(persona, userMessage);
        }
    }
    
    generateContextualResponse(persona, userMessage) {
        const lowerMessage = userMessage.toLowerCase();
        const conversationContext = this.getConversationContext();
        
        // Comprehensive question pattern matching with context
        const questionPatterns = [
            // Pain points and frustrations
            {
                patterns: ['frustrat', 'annoying', 'difficult', 'problem', 'challenge', 'struggle', 'hate', 'worst'],
                response: () => this.generateFrustrationResponse(persona, conversationContext)
            },
            
            // Solutions and improvements
            {
                patterns: ['help', 'easier', 'solve', 'solution', 'improve', 'better', 'fix', 'change'],
                response: () => this.generateSolutionResponse(persona, conversationContext)
            },
            
            // Features and priorities
            {
                patterns: ['feature', 'priorit', 'important', 'need', 'wish', 'want', 'require'],
                response: () => this.generateFeatureResponse(persona, conversationContext)
            },
            
            // Daily workflow and routine
            {
                patterns: ['day', 'typical', 'routine', 'workflow', 'process', 'usually', 'normally'],
                response: () => this.generateWorkflowResponse(persona, conversationContext)
            },
            
            // Goals and objectives
            {
                patterns: ['goal', 'achieve', 'objective', 'success', 'accomplish', 'target'],
                response: () => this.generateGoalResponse(persona, conversationContext)
            },
            
            // Tools and technology
            {
                patterns: ['tool', 'software', 'platform', 'system', 'technology', 'app'],
                response: () => this.generateToolResponse(persona, conversationContext)
            },
            
            // Team and collaboration
            {
                patterns: ['team', 'colleague', 'collaborate', 'work together', 'share', 'communicate'],
                response: () => this.generateCollaborationResponse(persona, conversationContext)
            },
            
            // Time and efficiency
            {
                patterns: ['time', 'quick', 'fast', 'efficient', 'speed', 'slow', 'delay'],
                response: () => this.generateTimeResponse(persona, conversationContext)
            },
            
            // Data and information
            {
                patterns: ['data', 'information', 'report', 'analytics', 'insight', 'metric'],
                response: () => this.generateDataResponse(persona, conversationContext)
            },
            
            // User experience
            {
                patterns: ['experience', 'interface', 'design', 'usability', 'user-friendly'],
                response: () => this.generateUXResponse(persona, conversationContext)
            }
        ];
        
        // Find matching pattern
        for (const pattern of questionPatterns) {
            if (pattern.patterns.some(p => lowerMessage.includes(p))) {
                return pattern.response();
            }
        }
        
        // Fallback to contextual default response
        return this.generateSmartDefaultResponse(persona, userMessage, conversationContext);
    }
    
    getConversationContext() {
        // Analyze recent conversation for context
        const recentMessages = this.chatHistory.slice(-6); // Last 6 messages
        const topics = [];
        
        recentMessages.forEach(msg => {
            const message = msg.message.toLowerCase();
            if (message.includes('frustrat') || message.includes('problem')) topics.push('frustration');
            if (message.includes('goal') || message.includes('achieve')) topics.push('goals');
            if (message.includes('team') || message.includes('collaborate')) topics.push('collaboration');
            if (message.includes('tool') || message.includes('software')) topics.push('tools');
            if (message.includes('time') || message.includes('efficient')) topics.push('efficiency');
        });
        
        return {
            topics: [...new Set(topics)], // Remove duplicates
            messageCount: this.chatHistory.length,
            hasDiscussedFrustrations: topics.includes('frustration'),
            hasDiscussedGoals: topics.includes('goals'),
            hasDiscussedTools: topics.includes('tools')
        };
    }
    
    generateFrustrationResponse(persona, context) {
        const traits = persona.traits;
        let response = "";
        
        // Use trait-specific frustration if available
        if (traits.length > 0) {
            const randomTrait = traits[Math.floor(Math.random() * traits.length)];
            if (this.responseTemplates.frustration[randomTrait]) {
                response = this.responseTemplates.frustration[randomTrait];
            }
        }
        
        // If no trait-specific response, use pain points
        if (!response) {
            response = persona.painPoints || "The biggest challenge is probably the lack of efficient tools to get my job done properly.";
        }
        
        // Add context-specific follow-up
        if (context.hasDiscussedFrustrations) {
            response += " This ties back to what we were discussing earlier - it's all interconnected.";
        } else {
            response += ` It's especially challenging in ${persona.productDomain.toLowerCase()} where efficiency is crucial.`;
        }
        
        return response;
    }
    
    generateSolutionResponse(persona, context) {
        const domainSolution = this.responseTemplates.solutions[persona.productDomain];
        let response = domainSolution || "I think better automation and more intuitive interfaces would solve most of my problems.";
        
        // Add persona-specific context
        if (persona.traits.includes('Tech-savvy')) {
            response += " I'm comfortable with technology, so I'd appreciate advanced features and customization options.";
        } else if (persona.traits.includes('Fast-paced')) {
            response += " The key is speed - I need solutions that don't slow me down.";
        } else if (persona.traits.includes('Collaborative')) {
            response += " Any solution needs to work well with team workflows and communication.";
        }
        
        return response;
    }
    
    generateFeatureResponse(persona, context) {
        const traits = persona.traits;
        let response = "";
        
        if (traits.length > 0) {
            const randomTrait = traits[Math.floor(Math.random() * traits.length)];
            if (this.responseTemplates.features[randomTrait]) {
                response = this.responseTemplates.features[randomTrait];
            }
        }
        
        if (!response) {
            response = "I'd prioritize features that save time and reduce complexity in my workflow.";
        }
        
        // Add goal-oriented context
        response += ` Given that my main goal is ${persona.goals.toLowerCase()}, any feature should directly support that objective.`;
        
        return response;
    }
    
    generateWorkflowResponse(persona, context) {
        const workflowTemplates = {
            'E-commerce': `I usually start my day by checking inventory levels and customer inquiries. Then I focus on optimizing product listings and analyzing sales data. ${persona.goals}`,
            'SaaS': `My typical day involves checking dashboards, reviewing team progress, and prioritizing feature requests. I spend a lot of time in meetings and coordinating with different departments.`,
            'Healthcare': `I begin by reviewing patient schedules and updating medical records. Patient care takes priority, but I also need time for documentation and care coordination.`,
            'Education': `I start by preparing lesson materials and reviewing student progress. The day is filled with teaching, grading, and one-on-one student interactions.`,
            'FinTech': `My day starts with market analysis and checking system alerts. I spend time on risk assessment, client communications, and ensuring compliance.`
        };
        
        let response = workflowTemplates[persona.productDomain] || `My typical day involves ${persona.goals.toLowerCase()}. I usually start by checking my priorities and then focus on the most important tasks.`;
        
        if (persona.painPoints) {
            response += ` The main challenge is ${persona.painPoints.toLowerCase()}.`;
        }
        
        return response;
    }
    
    generateGoalResponse(persona, context) {
        let response = `My main goal is ${persona.goals}. That's really what drives everything I do.`;
        
        // Add context about how goals relate to domain
        const goalContexts = {
            'E-commerce': ' In e-commerce, success means happy customers and growing sales.',
            'SaaS': ' In the SaaS world, it\'s all about user adoption and feature utilization.',
            'Healthcare': ' In healthcare, patient outcomes are always the top priority.',
            'Education': ' In education, student success and engagement are what matter most.',
            'FinTech': ' In financial services, accuracy and trust are fundamental.'
        };
        
        response += goalContexts[persona.productDomain] || '';
        
        if (context.hasDiscussedFrustrations) {
            response += " That's why the challenges we discussed earlier are so important to address.";
        }
        
        return response;
    }
    
    generateToolResponse(persona, context) {
        const toolPreferences = {
            'Tech-savvy': "I love tools that offer advanced features and integrations. APIs and customization options are big pluses for me.",
            'Fast-paced': "I need tools that are lightning fast and don't require a lot of setup. Quick actions and shortcuts are essential.",
            'Collaborative': "The best tools are ones that facilitate team communication and shared workflows. Real-time collaboration is key.",
            'Detail-oriented': "I prefer tools with comprehensive reporting and detailed analytics. I need to see all the data.",
            'Analytical': "Data visualization and robust analytics capabilities are must-haves. I want to understand the 'why' behind everything."
        };
        
        let response = "When it comes to tools, ";
        
        if (persona.traits.length > 0) {
            const trait = persona.traits[0]; // Use primary trait
            response += toolPreferences[trait] || "I look for reliability and ease of use above all else.";
        } else {
            response += "I look for reliability and ease of use above all else.";
        }
        
        // Add domain-specific tool needs
        const domainTools = {
            'E-commerce': " For e-commerce, inventory management and customer analytics tools are crucial.",
            'SaaS': " In SaaS, I rely heavily on project management and user analytics platforms.",
            'Healthcare': " Healthcare requires secure, HIPAA-compliant tools for patient management."
        };
        
        response += domainTools[persona.productDomain] || "";
        
        return response;
    }
    
    generateCollaborationResponse(persona, context) {
        let response = "";
        
        if (persona.traits.includes('Collaborative')) {
            response = "Collaboration is huge for me. The best results always come from working together as a team. ";
        } else if (persona.traits.includes('Fast-paced')) {
            response = "I collaborate when needed, but I prefer quick, efficient communication that doesn't slow things down. ";
        } else {
            response = "I work with my team regularly, and good communication is essential for success. ";
        }
        
        response += `In ${persona.productDomain.toLowerCase()}, teamwork means ${persona.goals.toLowerCase()}. Clear communication and shared tools make all the difference.`;
        
        return response;
    }
    
    generateTimeResponse(persona, context) {
        const timeResponses = {
            'Fast-paced': "Time is absolutely critical for me. I need everything to happen quickly - slow processes drive me crazy.",
            'Detail-oriented': "I need time to review things thoroughly, but I also understand the importance of meeting deadlines.",
            'Analytical': "I prefer to take the time needed to analyze things properly, but I know when to move quickly on decisions."
        };
        
        let response = "";
        
        if (persona.traits.length > 0) {
            const trait = persona.traits.find(t => timeResponses[t]);
            response = timeResponses[trait] || "Time management is always a balancing act between speed and quality.";
        } else {
            response = "Time management is always a balancing act between speed and quality.";
        }
        
        if (persona.painPoints && persona.painPoints.toLowerCase().includes('time')) {
            response += " That's actually one of my biggest pain points right now.";
        }
        
        return response;
    }
    
    generateDataResponse(persona, context) {
        let response = "";
        
        if (persona.traits.includes('Analytical')) {
            response = "Data and analytics are absolutely essential for me. I need to understand the numbers behind every decision. ";
        } else if (persona.traits.includes('Detail-oriented')) {
            response = "I rely heavily on accurate data and detailed reports to do my job effectively. ";
        } else {
            response = "Data helps me make better decisions, though I prefer it presented in a clear, actionable way. ";
        }
        
        // Add domain-specific data needs
        const dataNeeds = {
            'E-commerce': "In e-commerce, customer behavior data and sales analytics are crucial for success.",
            'SaaS': "For SaaS, user engagement metrics and feature adoption data drive our product decisions.",
            'Healthcare': "In healthcare, patient data and outcome metrics are essential for quality care.",
            'FinTech': "Financial data accuracy and real-time market information are non-negotiable."
        };
        
        response += dataNeeds[persona.productDomain] || "Having access to relevant, timely data makes all the difference.";
        
        return response;
    }
    
    generateUXResponse(persona, context) {
        let response = "";
        
        if (persona.traits.includes('Tech-savvy')) {
            response = "I appreciate good design, but I'm more interested in functionality and power features. A clean interface that gets out of my way is ideal.";
        } else if (persona.traits.includes('Fast-paced')) {
            response = "User experience needs to be fast and intuitive. I don't have time to figure out complicated interfaces.";
        } else {
            response = "Good user experience is really important to me. I want things to be intuitive and easy to use.";
        }
        
        if (persona.traits.includes('Detail-oriented')) {
            response += " I also need access to detailed information when I need it, so progressive disclosure works well.";
        }
        
        return response;
    }
    
    generateSmartDefaultResponse(persona, userMessage, context) {
        // Analyze the message for emotional tone and content
        const lowerMessage = userMessage.toLowerCase();
        
        // Contextual responses based on conversation flow
        if (context.messageCount > 8) {
            const deepResponses = [
                `You know, talking about this really highlights how important ${persona.goals.toLowerCase()} is to my daily work.`,
                `That's a thoughtful question. In my experience as a ${persona.jobTitle}, I've learned that ${persona.productDomain.toLowerCase()} requires a balance of different approaches.`,
                `I appreciate you digging deeper into this. It really shows how interconnected everything is in ${persona.productDomain.toLowerCase()}.`
            ];
            return deepResponses[Math.floor(Math.random() * deepResponses.length)];
        }
        
        // Question-aware responses
        if (lowerMessage.includes('?') || lowerMessage.includes('what') || lowerMessage.includes('how') || lowerMessage.includes('why')) {
            const questionResponses = [
                `That's a great question. From my perspective as a ${persona.jobTitle}, I'd say it really depends on ${persona.goals.toLowerCase()}.`,
                `I'm glad you asked about that. It's actually quite relevant to what I deal with in ${persona.productDomain.toLowerCase()}.`,
                `That's something I think about often. In my role, it ties directly to ${persona.goals.toLowerCase()}.`
            ];
            return questionResponses[Math.floor(Math.random() * questionResponses.length)];
        }
        
        // Fallback with persona context
        const contextualResponses = [
            `That's an interesting point. In ${persona.productDomain.toLowerCase()}, I find that perspective really matters.`,
            `I appreciate you bringing that up. As someone focused on ${persona.goals.toLowerCase()}, that resonates with me.`,
            `That makes sense. Given my experience in ${persona.productDomain.toLowerCase()}, I can definitely relate to that.`,
            `You're touching on something important there. It's directly related to what I'm trying to achieve.`
        ];
        
        return contextualResponses[Math.floor(Math.random() * contextualResponses.length)];
    }
    
    generateNewQuestion() {
        const context = this.getConversationContext();
        let questions = [];
        
        // Context-aware question selection
        if (!context.hasDiscussedFrustrations) {
            questions.push(
                "What's your biggest time-waster during the day?",
                "What's the most frustrating part of your current workflow?",
                "What keeps you up at night regarding work?"
            );
        }
        
        if (!context.hasDiscussedGoals) {
            questions.push(
                "How do you currently measure success in your role?",
                "What would your ideal workflow look like?",
                "What motivates you most in your work?"
            );
        }
        
        if (!context.hasDiscussedTools) {
            questions.push(
                "If you could automate one task, what would it be?",
                "What tools do you wish existed but don't?",
                "How satisfied are you with your current tools?"
            );
        }
        
        // Always available questions
        const universalQuestions = [
            "What information do you wish you had easier access to?",
            "How do you stay updated with industry trends?",
            "How do you handle information overload?",
            "What would make your job 10x easier?",
            "How do you prioritize when everything seems urgent?",
            "What's the best part of your current role?",
            "If you could change one thing about your industry, what would it be?",
            "How do you collaborate with your team?",
            "What skills are you trying to develop?",
            "What's your prediction for the future of your field?"
        ];
        
        questions.push(...universalQuestions);
        
        // Domain-specific questions
        const domainQuestions = {
            'E-commerce': [
                "How do you stay on top of customer needs and preferences?",
                "What's your approach to inventory management?",
                "How do you handle seasonal demand fluctuations?"
            ],
            'SaaS': [
                "How do you balance feature requests with technical debt?",
                "What metrics do you use to measure user satisfaction?",
                "How do you prioritize product roadmap items?"
            ],
            'Healthcare': [
                "How do you ensure patient data security while maintaining efficiency?",
                "What's your approach to staying current with medical best practices?",
                "How do you balance patient care with administrative tasks?"
            ],
            'Education': [
                "How do you adapt your teaching style for different learning preferences?",
                "What's your approach to measuring student progress?",
                "How do you stay current with educational technology?"
            ],
            'FinTech': [
                "How do you balance innovation with regulatory compliance?",
                "What's your approach to risk assessment?",
                "How do you stay current with financial regulations?"
            ]
        };
        
        if (domainQuestions[this.currentPersona.productDomain]) {
            questions.push(...domainQuestions[this.currentPersona.productDomain]);
        }
        
        const randomQuestion = questions[Math.floor(Math.random() * questions.length)];
        this.chatInput.value = randomQuestion;
        this.chatInput.focus();
    }
    
    updateQuickQuestions() {
        const context = this.getConversationContext();
        const quickQuestionButtons = document.querySelectorAll('.quick-question');
        
        // Define context-aware quick questions
        let contextualQuestions = [];
        
        if (!context.hasDiscussedFrustrations) {
            contextualQuestions.push({
                text: "Most frustrating part?",
                question: "What's the most frustrating part of your day?"
            });
        }
        
        if (!context.hasDiscussedGoals) {
            contextualQuestions.push({
                text: "Main goals?",
                question: "What are your main goals right now?"
            });
        }
        
        if (!context.hasDiscussedTools) {
            contextualQuestions.push({
                text: "Current tools?",
                question: "How satisfied are you with your current tools?"
            });
        }
        
        // Always available questions
        contextualQuestions.push(
            {
                text: "What would help?",
                question: "What would make your job easier?"
            },
            {
                text: "Priority features?",
                question: "What features would you prioritize?"
            }
        );
        
        // Update the quick question buttons
        quickQuestionButtons.forEach((btn, index) => {
            if (contextualQuestions[index]) {
                btn.textContent = contextualQuestions[index].text;
                btn.dataset.question = contextualQuestions[index].question;
                btn.style.display = 'inline-block';
            } else {
                btn.style.display = 'none';
            }
        });
    }
    
    exportChat() {
        if (this.chatHistory.length === 0) {
            this.showToast('No chat history to export.', 'error');
            return;
        }
        
        const chatData = {
            persona: {
                name: this.currentPersona.personaName,
                jobTitle: this.currentPersona.jobTitle,
                domain: this.currentPersona.productDomain
            },
            timestamp: new Date().toISOString(),
            messages: this.chatHistory
        };
        
        const dataStr = JSON.stringify(chatData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `persona-chat-${this.currentPersona.personaName.replace(/\\s+/g, '-').toLowerCase()}-${Date.now()}.json`;
        link.click();
        
        this.showToast('Chat exported successfully!');
    }
    
    setLoadingState(loading) {
        const btnText = this.generateBtn.querySelector('.btn-text');
        const btnLoading = this.generateBtn.querySelector('.btn-loading');
        
        if (loading) {
            btnText.style.display = 'none';
            btnLoading.style.display = 'flex';
            this.generateBtn.disabled = true;
        } else {
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
            this.generateBtn.disabled = false;
        }
    }
    
    showToast(message, type = 'success') {
        // Remove existing toast
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        // Add toast styles
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#dc3545' : '#22c55e'};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            font-weight: 500;
            z-index: 1000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 300px;
        `;
        
        document.body.appendChild(toast);
        
        // Show toast
        setTimeout(() => {
            toast.style.transform = 'translateX(0)';
        }, 100);
        
        // Hide toast
        setTimeout(() => {
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new UserPersonaChat();
});
