// Competitive Analysis Generator JavaScript
document.addEventListener('DOMContentLoaded', function() {
    initializeCompetitiveAnalysis();
});

function initializeCompetitiveAnalysis() {
    setupModeSelector();
    setupFormValidation();
    setupCharacterCounters();
    setupEventListeners();
    setupToastContainer();
    
    // Set default mode
    switchMode('comprehensive');
}

// Mode Management
function setupModeSelector() {
    const modeBtns = document.querySelectorAll('.mode-btn');
    
    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = btn.dataset.mode;
            switchMode(mode);
        });
    });
}

function switchMode(mode) {
    const modeBtns = document.querySelectorAll('.mode-btn');
    const modeContents = document.querySelectorAll('.input-section');
    
    modeBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    
    modeContents.forEach(content => {
        content.style.display = content.id === `${mode}-mode` ? 'block' : 'none';
    });
}

// Character Counters
function setupCharacterCounters() {
    const textareas = document.querySelectorAll('textarea');
    const inputs = document.querySelectorAll('input[type="text"]');
    
    [...textareas, ...inputs].forEach(element => {
        const charCount = element.nextElementSibling;
        if (charCount && charCount.classList.contains('char-count')) {
            updateCharacterCount(element, charCount);
            element.addEventListener('input', () => {
                updateCharacterCount(element, charCount);
            });
        }
    });
}

function updateCharacterCount(element, charCountElement) {
    const count = element.value.length;
    const maxLength = element.getAttribute('maxlength') || 'No limit';
    charCountElement.textContent = maxLength === 'No limit' ? `${count} characters` : `${count}/${maxLength}`;
}

// Event Listeners
function setupEventListeners() {
    // Generate button listeners
    const generateBtns = document.querySelectorAll('.generate-btn');
    generateBtns.forEach(btn => {
        btn.addEventListener('click', handleGenerate);
    });
    
    // Action button listeners
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('copy-btn')) {
            copyAnalysis();
        } else if (e.target.classList.contains('download-btn')) {
            downloadAnalysis();
        } else if (e.target.classList.contains('export-html-btn')) {
            exportHTMLAnalysis();
        } else if (e.target.classList.contains('new-analysis-btn')) {
            resetForm();
        }
    });
}

// Form Validation
function setupFormValidation() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            handleGenerate(e);
        });
    });
}

// Generate Analysis
async function handleGenerate(e) {
    e.preventDefault();
    
    const button = e.target;
    const mode = document.querySelector('.mode-btn.active').dataset.mode;
    
    try {
        setLoadingState(button, true);
        
        const formData = collectFormData(mode);
        if (!validateFormData(formData, mode)) {
            showToast('Please fill in all required fields', 'error');
            return;
        }
        
        const analysis = generateCompetitiveAnalysis(formData, mode);
        displayAnalysis(analysis);
        
        // Scroll to output
        document.getElementById('output-section').scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
        
        showToast('Competitive analysis generated successfully!', 'success');
        
    } catch (error) {
        console.error('Error generating analysis:', error);
        showToast('Error generating analysis. Please try again.', 'error');
    } finally {
        setLoadingState(button, false);
    }
}

// Collect Form Data
function collectFormData(mode) {
    const data = {
        mode: mode,
        timestamp: new Date().toLocaleString()
    };
    
    if (mode === 'comprehensive') {
        // Market Context
        data.marketSegment = getValue('market-segment');
        data.targetAudience = getValue('target-audience');
        data.marketDescription = getValue('market-description');
        
        // Your Product
        data.yourProduct = {
            name: getValue('your-product-name'),
            stage: getValue('your-product-stage'),
            valueProposition: getValue('your-value-proposition'),
            keyFeatures: getValue('your-key-features')
        };
        
        // Competitors
        data.competitors = [];
        for (let i = 1; i <= 3; i++) {
            const name = getValue(`competitor-${i}-name`);
            if (name) {
                data.competitors.push({
                    name: name,
                    type: getValue(`competitor-${i}-type`),
                    strengths: getValue(`competitor-${i}-strengths`),
                    weaknesses: getValue(`competitor-${i}-weaknesses`),
                    pricing: getValue(`competitor-${i}-pricing`),
                    marketPosition: getValue(`competitor-${i}-market-share`)
                });
            }
        }
        
        // Analysis Focus
        data.analysisGoals = getValue('analysis-goals');
        data.keyFactors = getValue('key-factors');
        data.timeHorizon = getValue('time-horizon');
        data.analysisType = getValue('analysis-type');
        
    } else if (mode === 'quick') {
        data.market = getValue('quick-market');
        data.yourProduct = getValue('quick-your-product');
        data.competitors = getValue('quick-competitors');
        data.focus = getValue('quick-focus');
        data.goal = getValue('quick-goal');
    }
    
    return data;
}

// Helper Functions
function getValue(id) {
    const element = document.getElementById(id);
    return element ? element.value.trim() : '';
}

// Validation
function validateFormData(data, mode) {
    if (mode === 'comprehensive') {
        const requiredFields = ['marketSegment', 'targetAudience', 'marketDescription'];
        const productFields = ['name', 'stage', 'valueProposition'];
        const analysisFields = ['analysisGoals', 'keyFactors', 'timeHorizon', 'analysisType'];
        
        const basicValid = requiredFields.every(field => data[field] && data[field].length > 0);
        const productValid = productFields.every(field => data.yourProduct[field] && data.yourProduct[field].length > 0);
        const analysisValid = analysisFields.every(field => data[field] && data[field].length > 0);
        const hasCompetitors = data.competitors.length > 0;
        
        return basicValid && productValid && analysisValid && hasCompetitors;
    } else if (mode === 'quick') {
        const requiredFields = ['market', 'yourProduct', 'competitors', 'focus', 'goal'];
        return requiredFields.every(field => data[field] && data[field].length > 0);
    }
    return false;
}

// Generate Competitive Analysis
function generateCompetitiveAnalysis(data, mode) {
    if (mode === 'comprehensive') {
        return generateComprehensiveAnalysis(data);
    } else {
        return generateQuickAnalysis(data);
    }
}

function generateComprehensiveAnalysis(data) {
    const competitors = data.competitors;
    const analysisType = data.analysisType;
    
    return {
        title: `Competitive Analysis: ${data.marketSegment}`,
        subtitle: `Analysis for ${data.yourProduct.name}`,
        generatedDate: data.timestamp,
        
        executiveSummary: generateExecutiveSummary(data),
        marketOverview: generateMarketOverview(data),
        productAnalysis: generateProductAnalysis(data.yourProduct),
        competitorProfiles: generateCompetitorProfiles(competitors),
        competitiveMatrix: generateCompetitiveMatrix(data),
        swotAnalysis: generateSWOTAnalysis(data),
        positioningAnalysis: generatePositioningAnalysis(data),
        keyInsights: generateKeyInsights(data),
        strategicRecommendations: generateStrategicRecommendations(data),
        actionPlan: generateActionPlan(data),
        
        analysisType: analysisType,
        timeHorizon: data.timeHorizon,
        isComprehensive: true
    };
}

function generateQuickAnalysis(data) {
    const competitors = parseQuickCompetitors(data.competitors);
    
    return {
        title: `Quick Competitive Analysis: ${data.market}`,
        subtitle: `Comparison for ${data.yourProduct}`,
        generatedDate: data.timestamp,
        
        overview: generateQuickOverview(data),
        competitorComparison: generateQuickComparison(competitors, data),
        focusedAnalysis: generateFocusedAnalysis(data),
        quickInsights: generateQuickInsights(data, competitors),
        immediateActions: generateImmediateActions(data),
        
        focus: data.focus,
        isQuick: true
    };
}

// Comprehensive Analysis Generators
function generateExecutiveSummary(data) {
    const competitorCount = data.competitors.length;
    const productStage = data.yourProduct.stage;
    const timeHorizon = data.timeHorizon;
    
    return `
        <p>This competitive analysis examines the <strong>${data.marketSegment}</strong> market, focusing on positioning opportunities for <strong>${data.yourProduct.name}</strong>. Our analysis covers ${competitorCount} key competitors across a <strong>${timeHorizon}</strong> timeframe.</p>
        
        <p><strong>Market Context:</strong> ${data.marketDescription}</p>
        
        <p><strong>Product Stage:</strong> ${data.yourProduct.name} is currently in the <strong>${productStage}</strong> stage, targeting <strong>${data.targetAudience}</strong>.</p>
        
        <p><strong>Analysis Focus:</strong> ${data.analysisGoals}</p>
    `;
}

function generateMarketOverview(data) {
    return `
        <p><strong>Market Segment:</strong> ${data.marketSegment}</p>
        <p><strong>Target Audience:</strong> ${data.targetAudience}</p>
        <p><strong>Market Dynamics:</strong> ${data.marketDescription}</p>
        <p><strong>Key Evaluation Factors:</strong> ${data.keyFactors}</p>
        
        <h4>Competitive Landscape</h4>
        <p>The market features ${data.competitors.length} primary competitors with varying market positions:</p>
        <ul>
            ${data.competitors.map(comp => `
                <li><strong>${comp.name}</strong> - ${comp.type} competitor with ${comp.marketPosition} market position</li>
            `).join('')}
        </ul>
    `;
}

function generateProductAnalysis(product) {
    const features = product.keyFeatures.split('\n').filter(f => f.trim());
    
    return `
        <h4>Product Overview</h4>
        <p><strong>Product Name:</strong> ${product.name}</p>
        <p><strong>Development Stage:</strong> ${getStageDescription(product.stage)}</p>
        
        <h4>Value Proposition</h4>
        <p>${product.valueProposition}</p>
        
        <h4>Key Features & Capabilities</h4>
        <ul>
            ${features.map(feature => `<li>${feature.trim()}</li>`).join('')}
        </ul>
    `;
}

function generateCompetitorProfiles(competitors) {
    return competitors.map(competitor => ({
        name: competitor.name,
        type: competitor.type,
        marketPosition: competitor.marketPosition,
        pricing: competitor.pricing,
        strengths: competitor.strengths.split('\n').filter(s => s.trim()),
        weaknesses: competitor.weaknesses.split('\n').filter(w => w.trim()),
        competitiveType: getCompetitiveTypeDescription(competitor.type),
        positionDescription: getPositionDescription(competitor.marketPosition)
    }));
}

function generateCompetitiveMatrix(data) {
    const factors = data.keyFactors.split('\n').filter(f => f.trim()).slice(0, 5);
    
    return {
        factors: factors,
        competitors: data.competitors.map(comp => ({
            name: comp.name,
            type: comp.type,
            marketPosition: comp.marketPosition,
            pricing: comp.pricing
        })),
        yourProduct: data.yourProduct.name
    };
}

function generateSWOTAnalysis(data) {
    const yourProduct = data.yourProduct;
    const competitors = data.competitors;
    
    // Generate SWOT based on competitor analysis
    const allStrengths = competitors.flatMap(c => c.strengths.split('\n').filter(s => s.trim()));
    const allWeaknesses = competitors.flatMap(c => c.weaknesses.split('\n').filter(w => w.trim()));
    
    return {
        strengths: generateSWOTStrengths(yourProduct, competitors),
        weaknesses: generateSWOTWeaknesses(yourProduct, competitors),
        opportunities: generateSWOTOpportunities(data, allWeaknesses),
        threats: generateSWOTThreats(data, allStrengths)
    };
}

function generateSWOTStrengths(product, competitors) {
    const features = product.keyFeatures.split('\n').filter(f => f.trim()).slice(0, 4);
    return [
        `Unique value proposition: ${product.valueProposition.substring(0, 100)}...`,
        ...features.map(f => f.trim()),
        `Product stage advantage: ${getStageDescription(product.stage)}`
    ].filter(s => s.length > 0);
}

function generateSWOTWeaknesses(product, competitors) {
    const stage = product.stage;
    const weaknesses = [];
    
    if (stage === 'concept' || stage === 'development') {
        weaknesses.push('Product still in early development phase');
        weaknesses.push('Limited market validation and user feedback');
    }
    
    if (competitors.some(c => c.marketPosition === 'leader')) {
        weaknesses.push('Competing against established market leaders');
        weaknesses.push('Limited brand recognition compared to incumbents');
    }
    
    weaknesses.push('Resource constraints compared to larger competitors');
    weaknesses.push('Need to establish market credibility and trust');
    
    return weaknesses.slice(0, 4);
}

function generateSWOTOpportunities(data, competitorWeaknesses) {
    const opportunities = [
        `Growing market in ${data.marketSegment}`,
        `Targeting underserved ${data.targetAudience}`,
        'Technology advancements enabling new solutions',
        'Changing customer expectations and needs'
    ];
    
    // Add opportunities based on competitor weaknesses
    if (competitorWeaknesses.length > 0) {
        opportunities.push(`Address gaps: ${competitorWeaknesses[0]}`);
    }
    
    return opportunities.slice(0, 5);
}

function generateSWOTThreats(data, competitorStrengths) {
    const threats = [
        'Intense competition from established players',
        'Market saturation and price pressure',
        'Rapid technological changes',
        'Economic downturn affecting customer spending'
    ];
    
    // Add threats based on competitor strengths
    if (competitorStrengths.length > 0) {
        threats.push(`Competitor advantage: ${competitorStrengths[0]}`);
    }
    
    return threats.slice(0, 5);
}

function generatePositioningAnalysis(data) {
    const competitors = data.competitors;
    const yourProduct = data.yourProduct;
    
    return {
        marketGaps: identifyMarketGaps(competitors, data),
        positioningOptions: generatePositioningOptions(yourProduct, competitors),
        differentiationStrategy: generateDifferentiationStrategy(yourProduct, competitors),
        targetSegments: generateTargetSegments(data)
    };
}

function generateKeyInsights(data) {
    const insights = [];
    const competitors = data.competitors;
    
    // Market position insights
    const leaders = competitors.filter(c => c.marketPosition === 'leader');
    const challengers = competitors.filter(c => c.marketPosition === 'challenger');
    
    if (leaders.length > 0) {
        insights.push(`Market dominated by ${leaders.length} leader(s): ${leaders.map(l => l.name).join(', ')}`);
    }
    
    if (challengers.length > 1) {
        insights.push(`Competitive challenger segment with ${challengers.length} strong players`);
    }
    
    // Pricing insights
    const pricingModels = [...new Set(competitors.map(c => c.pricing).filter(p => p))];
    if (pricingModels.length > 0) {
        insights.push(`Diverse pricing strategies: ${pricingModels.join(', ')}`);
    }
    
    // Feature gap insights
    insights.push(`Key differentiation opportunity in ${data.yourProduct.valueProposition.split(' ').slice(0, 8).join(' ')}...`);
    
    // Market timing
    insights.push(`${getStageDescription(data.yourProduct.stage)} timing provides specific advantages and challenges`);
    
    return insights.slice(0, 6);
}

function generateStrategicRecommendations(data) {
    const recommendations = [];
    const stage = data.yourProduct.stage;
    const competitors = data.competitors;
    
    // Stage-based recommendations
    if (stage === 'concept' || stage === 'development') {
        recommendations.push({
            category: 'Product Development',
            recommendation: 'Focus on unique features that competitors are lacking',
            rationale: 'Early stage allows for strategic feature positioning'
        });
    }
    
    if (stage === 'launched' || stage === 'established') {
        recommendations.push({
            category: 'Market Penetration',
            recommendation: 'Leverage existing product strengths for market share growth',
            rationale: 'Established product can compete on proven value'
        });
    }
    
    // Competition-based recommendations
    const directCompetitors = competitors.filter(c => c.type === 'direct');
    if (directCompetitors.length > 2) {
        recommendations.push({
            category: 'Differentiation',
            recommendation: 'Develop clear differentiation strategy to stand out',
            rationale: 'High direct competition requires strong positioning'
        });
    }
    
    // Market position recommendations
    const leaders = competitors.filter(c => c.marketPosition === 'leader');
    if (leaders.length > 0) {
        recommendations.push({
            category: 'Competitive Strategy',
            recommendation: 'Focus on niche segments or underserved markets',
            rationale: 'Avoid direct competition with market leaders initially'
        });
    }
    
    recommendations.push({
        category: 'Value Proposition',
        recommendation: 'Strengthen unique value proposition communication',
        rationale: 'Clear positioning essential in competitive market'
    });
    
    return recommendations.slice(0, 5);
}

function generateActionPlan(data) {
    const actions = [];
    const timeHorizon = data.timeHorizon;
    
    // Short-term actions (0-3 months)
    actions.push({
        timeframe: 'Immediate (0-3 months)',
        actions: [
            'Conduct detailed feature comparison with top 2 competitors',
            'Analyze competitor pricing strategies and customer feedback',
            'Identify 3 key differentiation opportunities',
            'Develop competitive positioning statement'
        ]
    });
    
    // Medium-term actions (3-12 months)
    if (timeHorizon !== 'current') {
        actions.push({
            timeframe: 'Short-term (3-12 months)',
            actions: [
                'Implement identified differentiation features',
                'Launch targeted marketing campaigns highlighting unique value',
                'Monitor competitor product updates and market moves',
                'Build strategic partnerships to strengthen market position'
            ]
        });
    }
    
    // Long-term actions (1+ years)
    if (timeHorizon === 'longterm' || timeHorizon === '2years') {
        actions.push({
            timeframe: 'Long-term (12+ months)',
            actions: [
                'Expand into adjacent market segments',
                'Develop advanced features ahead of competition',
                'Consider strategic acquisitions or partnerships',
                'Build market leadership in chosen niche segments'
            ]
        });
    }
    
    return actions;
}

// Quick Analysis Generators
function generateQuickOverview(data) {
    return `
        <p><strong>Market:</strong> ${data.market}</p>
        <p><strong>Your Product:</strong> ${data.yourProduct}</p>
        <p><strong>Analysis Focus:</strong> ${getFocusDescription(data.focus)}</p>
        <p><strong>Goal:</strong> ${data.goal}</p>
    `;
}

function parseQuickCompetitors(competitorsString) {
    return competitorsString.split('\n')
        .filter(line => line.trim())
        .map(line => {
            const parts = line.trim().split(' - ');
            return {
                name: parts[0].trim(),
                description: parts[1] ? parts[1].trim() : 'No description provided'
            };
        });
}

function generateQuickComparison(competitors, data) {
    const focus = data.focus;
    
    return competitors.map(competitor => ({
        name: competitor.name,
        description: competitor.description,
        comparison: generateQuickComparisonPoint(competitor, focus)
    }));
}

function generateQuickComparisonPoint(competitor, focus) {
    const focusMap = {
        'features': 'Feature set and capabilities analysis needed',
        'pricing': 'Pricing model comparison required',
        'market-position': 'Market positioning assessment needed',
        'strengths-weaknesses': 'Strengths and weaknesses evaluation required',
        'opportunities': 'Market opportunity analysis needed'
    };
    
    return focusMap[focus] || 'General competitive analysis needed';
}

function generateFocusedAnalysis(data) {
    const focus = data.focus;
    const focusContent = {
        'features': generateFeatureFocusedAnalysis(data),
        'pricing': generatePricingFocusedAnalysis(data),
        'market-position': generateMarketPositionFocusedAnalysis(data),
        'strengths-weaknesses': generateStrengthsWeaknessesFocusedAnalysis(data),
        'opportunities': generateOpportunitiesFocusedAnalysis(data)
    };
    
    return focusContent[focus] || generateGeneralFocusedAnalysis(data);
}

function generateFeatureFocusedAnalysis(data) {
    return {
        title: 'Feature Comparison Analysis',
        content: `
            <p>This analysis focuses on feature differentiation in the ${data.market} market.</p>
            <h4>Key Areas to Evaluate:</h4>
            <ul>
                <li>Core functionality comparison</li>
                <li>Unique feature identification</li>
                <li>Feature gap analysis</li>
                <li>User experience differentiation</li>
                <li>Technical capabilities assessment</li>
            </ul>
            <h4>Competitive Advantage Opportunities:</h4>
            <p>Focus on features that competitors lack or implement poorly. Your product "${data.yourProduct}" should emphasize unique capabilities.</p>
        `
    };
}

function generatePricingFocusedAnalysis(data) {
    return {
        title: 'Pricing Strategy Analysis',
        content: `
            <p>This analysis examines pricing models and strategies in the ${data.market} market.</p>
            <h4>Pricing Factors to Consider:</h4>
            <ul>
                <li>Competitor pricing tiers and models</li>
                <li>Value-based pricing opportunities</li>
                <li>Market price sensitivity</li>
                <li>Freemium vs. paid model analysis</li>
                <li>Enterprise vs. consumer pricing</li>
            </ul>
            <h4>Pricing Positioning:</h4>
            <p>Analyze where "${data.yourProduct}" can compete effectively on price while maintaining value proposition.</p>
        `
    };
}

function generateMarketPositionFocusedAnalysis(data) {
    return {
        title: 'Market Positioning Analysis',
        content: `
            <p>This analysis evaluates competitive positioning in the ${data.market} space.</p>
            <h4>Positioning Dimensions:</h4>
            <ul>
                <li>Market share and reach</li>
                <li>Brand recognition and trust</li>
                <li>Customer segment focus</li>
                <li>Geographic market presence</li>
                <li>Channel partnerships</li>
            </ul>
            <h4>Positioning Strategy:</h4>
            <p>Identify unique market position for "${data.yourProduct}" that avoids direct competition while maximizing market opportunity.</p>
        `
    };
}

function generateStrengthsWeaknessesFocusedAnalysis(data) {
    return {
        title: 'Competitive Strengths & Weaknesses',
        content: `
            <p>This analysis identifies key strengths and weaknesses across competitors in ${data.market}.</p>
            <h4>Analysis Framework:</h4>
            <ul>
                <li>Product capabilities assessment</li>
                <li>Market execution evaluation</li>
                <li>Customer satisfaction analysis</li>
                <li>Resource and scale advantages</li>
                <li>Strategic vulnerabilities</li>
            </ul>
            <h4>Strategic Implications:</h4>
            <p>Leverage competitor weaknesses and defend against their strengths to position "${data.yourProduct}" effectively.</p>
        `
    };
}

function generateOpportunitiesFocusedAnalysis(data) {
    return {
        title: 'Market Opportunities Analysis',
        content: `
            <p>This analysis identifies market opportunities in the ${data.market} space.</p>
            <h4>Opportunity Areas:</h4>
            <ul>
                <li>Underserved market segments</li>
                <li>Emerging customer needs</li>
                <li>Technology gaps and innovations</li>
                <li>Geographic expansion possibilities</li>
                <li>Partnership and integration opportunities</li>
            </ul>
            <h4>Market Entry Strategy:</h4>
            <p>Focus on opportunities where "${data.yourProduct}" can establish a strong competitive position with minimal direct competition.</p>
        `
    };
}

function generateGeneralFocusedAnalysis(data) {
    return {
        title: 'General Competitive Analysis',
        content: `
            <p>Comprehensive competitive overview for ${data.market} market.</p>
            <p>Analysis covers multiple dimensions including features, pricing, positioning, and market opportunities for "${data.yourProduct}".</p>
        `
    };
}

function generateQuickInsights(data, competitors) {
    const insights = [];
    
    insights.push(`${competitors.length} primary competitors identified in ${data.market}`);
    insights.push(`Focus area: ${getFocusDescription(data.focus)}`);
    insights.push(`Key strategic goal: ${data.goal}`);
    
    if (competitors.length > 3) {
        insights.push('Highly competitive market with multiple players');
    } else if (competitors.length <= 2) {
        insights.push('Market opportunity with limited direct competition');
    }
    
    insights.push(`Product positioning opportunity for ${data.yourProduct}`);
    
    return insights;
}

function generateImmediateActions(data) {
    const focus = data.focus;
    const actionMap = {
        'features': [
            'Create detailed feature comparison matrix',
            'Identify 3 unique feature opportunities',
            'Analyze competitor feature roadmaps'
        ],
        'pricing': [
            'Research competitor pricing models',
            'Analyze customer price sensitivity',
            'Develop pricing strategy options'
        ],
        'market-position': [
            'Map competitor market positions',
            'Identify positioning gaps',
            'Define unique market position'
        ],
        'strengths-weaknesses': [
            'Document competitor strengths/weaknesses',
            'Assess your competitive advantages',
            'Plan competitive response strategies'
        ],
        'opportunities': [
            'Research underserved market segments',
            'Identify emerging customer needs',
            'Evaluate partnership opportunities'
        ]
    };
    
    const baseActions = [
        'Monitor competitor activities weekly',
        'Gather customer feedback on competitors',
        'Track competitive pricing changes'
    ];
    
    return [...(actionMap[focus] || []), ...baseActions].slice(0, 6);
}

// Helper Functions
function getStageDescription(stage) {
    const stages = {
        'concept': 'Concept/Idea Stage',
        'development': 'In Development',
        'beta': 'Beta/Testing Phase',
        'launched': 'Recently Launched',
        'established': 'Established Product',
        'mature': 'Mature Product'
    };
    return stages[stage] || stage;
}

function getCompetitiveTypeDescription(type) {
    const types = {
        'direct': 'Direct competitor offering similar solutions',
        'indirect': 'Indirect competitor with alternative approaches',
        'substitute': 'Substitute product solving same problem differently',
        'potential': 'Potential future competitor'
    };
    return types[type] || type;
}

function getPositionDescription(position) {
    const positions = {
        'leader': 'Market leader with significant share and influence',
        'challenger': 'Strong challenger competing for market leadership',
        'follower': 'Market follower with established presence',
        'niche': 'Niche player focused on specific segments',
        'startup': 'Emerging startup with growth potential'
    };
    return positions[position] || position;
}

function getFocusDescription(focus) {
    const focuses = {
        'features': 'Feature Comparison and Differentiation',
        'pricing': 'Pricing Models and Strategy',
        'market-position': 'Market Positioning Analysis',
        'strengths-weaknesses': 'Competitive Strengths & Weaknesses',
        'opportunities': 'Market Opportunities Assessment'
    };
    return focuses[focus] || focus;
}

function identifyMarketGaps(competitors, data) {
    return [
        'Underserved customer segments in the market',
        'Feature gaps in current competitive offerings',
        'Pricing model opportunities not being exploited',
        'Geographic markets with limited competition',
        'Integration opportunities with complementary products'
    ];
}

function generatePositioningOptions(yourProduct, competitors) {
    return [
        {
            position: 'Premium Leader',
            description: 'Position as high-quality, feature-rich solution',
            suitability: 'Best if product has advanced capabilities'
        },
        {
            position: 'Value Provider',
            description: 'Compete on price-performance ratio',
            suitability: 'Effective if cost structure allows competitive pricing'
        },
        {
            position: 'Niche Specialist',
            description: 'Focus on specific market segment needs',
            suitability: 'Ideal for addressing underserved segments'
        },
        {
            position: 'Innovation Leader',
            description: 'Lead with cutting-edge technology/features',
            suitability: 'Requires strong R&D and technology capabilities'
        }
    ];
}

function generateDifferentiationStrategy(yourProduct, competitors) {
    return {
        primary: `Leverage unique value proposition: ${yourProduct.valueProposition}`,
        secondary: 'Focus on underserved customer needs and market gaps',
        execution: [
            'Develop distinctive product features',
            'Create superior user experience',
            'Build strong brand narrative',
            'Establish thought leadership'
        ]
    };
}

function generateTargetSegments(data) {
    return [
        {
            segment: 'Primary Target',
            description: data.targetAudience,
            opportunity: 'Core market with established need'
        },
        {
            segment: 'Secondary Market',
            description: 'Adjacent segments with similar needs',
            opportunity: 'Expansion opportunity with product adaptation'
        },
        {
            segment: 'Emerging Segment',
            description: 'New market segments with growing demand',
            opportunity: 'First-mover advantage potential'
        }
    ];
}

// Display Analysis
function displayAnalysis(analysis) {
    const outputSection = document.getElementById('output-section');
    const analysisOutput = document.getElementById('analysis-output');
    
    let html = '';
    
    if (analysis.isQuick) {
        html = generateQuickHTML(analysis);
    } else {
        html = generateComprehensiveHTML(analysis);
    }
    
    analysisOutput.innerHTML = html;
    outputSection.style.display = 'block';
}

function generateComprehensiveHTML(analysis) {
    return `
        <div class="analysis-header">
            <h1>${analysis.title}</h1>
            <div class="analysis-meta">
                <p><strong>Generated:</strong> ${analysis.generatedDate}</p>
                <p><strong>Analysis Type:</strong> ${analysis.analysisType}</p>
                <p><strong>Time Horizon:</strong> ${analysis.timeHorizon}</p>
            </div>
        </div>
        
        <h2><i class="fas fa-clipboard-list"></i> Executive Summary</h2>
        <div class="content-section">
            ${analysis.executiveSummary}
        </div>
        
        <h2><i class="fas fa-globe"></i> Market Overview</h2>
        <div class="content-section">
            ${analysis.marketOverview}
        </div>
        
        <h2><i class="fas fa-rocket"></i> Product Analysis</h2>
        <div class="content-section">
            ${analysis.productAnalysis}
        </div>
        
        <h2><i class="fas fa-users"></i> Competitor Profiles</h2>
        <div class="content-section">
            ${generateCompetitorProfilesHTML(analysis.competitorProfiles)}
        </div>
        
        <h2><i class="fas fa-table"></i> Competitive Matrix</h2>
        <div class="content-section">
            ${generateCompetitiveMatrixHTML(analysis.competitiveMatrix)}
        </div>
        
        <h2><i class="fas fa-chart-pie"></i> SWOT Analysis</h2>
        <div class="content-section">
            ${generateSWOTHTML(analysis.swotAnalysis)}
        </div>
        
        <h2><i class="fas fa-crosshairs"></i> Positioning Analysis</h2>
        <div class="content-section">
            ${generatePositioningHTML(analysis.positioningAnalysis)}
        </div>
        
        <div class="key-insights">
            <h3><i class="fas fa-lightbulb"></i> Key Insights</h3>
            ${analysis.keyInsights.map(insight => `
                <div class="insight-item">
                    <strong>Insight:</strong> ${insight}
                </div>
            `).join('')}
        </div>
        
        <div class="recommendations">
            <h3><i class="fas fa-bullseye"></i> Strategic Recommendations</h3>
            ${analysis.strategicRecommendations.map(rec => `
                <div class="recommendation-item">
                    <h4>${rec.category}</h4>
                    <p><strong>Recommendation:</strong> ${rec.recommendation}</p>
                    <p><strong>Rationale:</strong> ${rec.rationale}</p>
                </div>
            `).join('')}
        </div>
        
        <h2><i class="fas fa-tasks"></i> Action Plan</h2>
        <div class="content-section">
            ${generateActionPlanHTML(analysis.actionPlan)}
        </div>
    `;
}

function generateQuickHTML(analysis) {
    return `
        <div class="analysis-header">
            <h1>${analysis.title}</h1>
            <div class="analysis-meta">
                <p><strong>Generated:</strong> ${analysis.generatedDate}</p>
                <p><strong>Focus:</strong> ${analysis.focus}</p>
            </div>
        </div>
        
        <h2><i class="fas fa-tachometer-alt"></i> Quick Overview</h2>
        <div class="content-section">
            ${analysis.overview}
        </div>
        
        <h2><i class="fas fa-users"></i> Competitor Comparison</h2>
        <div class="content-section">
            ${generateQuickComparisonHTML(analysis.competitorComparison)}
        </div>
        
        <h2><i class="fas fa-bullseye"></i> Focused Analysis</h2>
        <div class="content-section">
            <h3>${analysis.focusedAnalysis.title}</h3>
            ${analysis.focusedAnalysis.content}
        </div>
        
        <div class="key-insights">
            <h3><i class="fas fa-lightbulb"></i> Quick Insights</h3>
            ${analysis.quickInsights.map(insight => `
                <div class="insight-item">
                    ${insight}
                </div>
            `).join('')}
        </div>
        
        <div class="recommendations">
            <h3><i class="fas fa-bolt"></i> Immediate Actions</h3>
            ${analysis.immediateActions.map(action => `
                <div class="recommendation-item">
                    ${action}
                </div>
            `).join('')}
        </div>
    `;
}

function generateCompetitorProfilesHTML(profiles) {
    return profiles.map(profile => `
        <div class="competitor-card">
            <div class="competitor-header">
                <div class="competitor-name">${profile.name}</div>
                <div class="competitor-type ${profile.type}">${profile.competitiveType}</div>
            </div>
            
            <p><strong>Market Position:</strong> ${profile.positionDescription}</p>
            <p><strong>Pricing:</strong> ${profile.pricing}</p>
            
            <div style="margin-top: 16px;">
                <h4 style="color: #22c55e;">Strengths</h4>
                <ul>
                    ${profile.strengths.map(strength => `<li>${strength}</li>`).join('')}
                </ul>
                
                <h4 style="color: #ef4444; margin-top: 12px;">Weaknesses</h4>
                <ul>
                    ${profile.weaknesses.map(weakness => `<li>${weakness}</li>`).join('')}
                </ul>
            </div>
        </div>
    `).join('');
}

function generateCompetitiveMatrixHTML(matrix) {
    return `
        <div class="comparison-table-container">
            <table class="comparison-table">
                <thead>
                    <tr>
                        <th>Company</th>
                        <th>Type</th>
                        <th>Market Position</th>
                        <th>Pricing</th>
                    </tr>
                </thead>
                <tbody>
                    <tr style="background: rgba(34, 197, 94, 0.1);">
                        <td><strong>${matrix.yourProduct}</strong></td>
                        <td>Your Product</td>
                        <td>Target Position</td>
                        <td>TBD</td>
                    </tr>
                    ${matrix.competitors.map(comp => `
                        <tr>
                            <td>${comp.name}</td>
                            <td>${comp.type}</td>
                            <td>${comp.marketPosition}</td>
                            <td>${comp.pricing}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
        
        <h4>Key Comparison Factors</h4>
        <ul>
            ${matrix.factors.map(factor => `<li>${factor}</li>`).join('')}
        </ul>
    `;
}

function generateSWOTHTML(swot) {
    return `
        <div class="swot-matrix">
            <div class="swot-quadrant strengths">
                <h4><i class="fas fa-plus-circle"></i> Strengths</h4>
                <ul>
                    ${swot.strengths.map(item => `<li>${item}</li>`).join('')}
                </ul>
            </div>
            
            <div class="swot-quadrant weaknesses">
                <h4><i class="fas fa-minus-circle"></i> Weaknesses</h4>
                <ul>
                    ${swot.weaknesses.map(item => `<li>${item}</li>`).join('')}
                </ul>
            </div>
            
            <div class="swot-quadrant opportunities">
                <h4><i class="fas fa-arrow-up-right"></i> Opportunities</h4>
                <ul>
                    ${swot.opportunities.map(item => `<li>${item}</li>`).join('')}
                </ul>
            </div>
            
            <div class="swot-quadrant threats">
                <h4><i class="fas fa-exclamation-triangle"></i> Threats</h4>
                <ul>
                    ${swot.threats.map(item => `<li>${item}</li>`).join('')}
                </ul>
            </div>
        </div>
    `;
}

function generatePositioningHTML(positioning) {
    return `
        <h4>Market Gaps Identified</h4>
        <ul>
            ${positioning.marketGaps.map(gap => `<li>${gap}</li>`).join('')}
        </ul>
        
        <h4>Positioning Options</h4>
        ${positioning.positioningOptions.map(option => `
            <div class="positioning-option" style="background: rgba(30, 41, 59, 0.6); padding: 16px; margin: 12px 0; border-radius: 8px;">
                <h5 style="color: #60a5fa;">${option.position}</h5>
                <p>${option.description}</p>
                <p><strong>Best for:</strong> ${option.suitability}</p>
            </div>
        `).join('')}
        
        <h4>Differentiation Strategy</h4>
        <p><strong>Primary:</strong> ${positioning.differentiationStrategy.primary}</p>
        <p><strong>Secondary:</strong> ${positioning.differentiationStrategy.secondary}</p>
        <p><strong>Execution:</strong></p>
        <ul>
            ${positioning.differentiationStrategy.execution.map(item => `<li>${item}</li>`).join('')}
        </ul>
        
        <h4>Target Segments</h4>
        ${positioning.targetSegments.map(segment => `
            <div style="background: rgba(15, 23, 42, 0.8); padding: 12px; margin: 8px 0; border-radius: 6px;">
                <h5 style="color: #22c55e;">${segment.segment}</h5>
                <p>${segment.description}</p>
                <p><strong>Opportunity:</strong> ${segment.opportunity}</p>
            </div>
        `).join('')}
    `;
}

function generateQuickComparisonHTML(comparison) {
    return comparison.map(comp => `
        <div class="competitor-card">
            <div class="competitor-header">
                <div class="competitor-name">${comp.name}</div>
            </div>
            <p>${comp.description}</p>
            <p><strong>Analysis Focus:</strong> ${comp.comparison}</p>
        </div>
    `).join('');
}

function generateActionPlanHTML(actionPlan) {
    return actionPlan.map(phase => `
        <div style="background: rgba(30, 41, 59, 0.6); padding: 20px; margin: 16px 0; border-radius: 8px; border-left: 4px solid #22c55e;">
            <h4 style="color: #22c55e;">${phase.timeframe}</h4>
            <ul>
                ${phase.actions.map(action => `<li>${action}</li>`).join('')}
            </ul>
        </div>
    `).join('');
}

// Utility Functions
function setLoadingState(button, isLoading) {
    if (isLoading) {
        button.disabled = true;
        button.innerHTML = `
            <div class="btn-loading">
                <div class="spinner"></div>
                Generating Analysis...
            </div>
        `;
    } else {
        button.disabled = false;
        button.innerHTML = button.textContent.includes('Quick') ? '<i class="fas fa-bolt"></i> Generate Quick Comparison' : '<i class="fas fa-chart-line"></i> Generate Deep Analysis';
    }
}

function copyAnalysis() {
    const analysisContent = document.querySelector('.analysis-document');
    if (analysisContent) {
        const text = analysisContent.innerText;
        navigator.clipboard.writeText(text).then(() => {
            showToast('Analysis copied to clipboard!', 'success');
        }).catch(() => {
            showToast('Failed to copy to clipboard', 'error');
        });
    }
}

function downloadAnalysis() {
    const analysisContent = document.querySelector('.analysis-document');
    if (analysisContent) {
        const text = analysisContent.innerText;
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'competitive-analysis.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showToast('Analysis downloaded!', 'success');
    }
}

function exportHTMLAnalysis() {
    const analysisContent = document.querySelector('.analysis-document');
    if (analysisContent) {
        const htmlContent = analysisContent.innerHTML;
        const fullHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Competitive Analysis Report</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; background: #f9f9f9; }
                    h1, h2, h3, h4 { color: #333; margin-top: 20px; }
                    .analysis-header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #ddd; padding-bottom: 20px; }
                    .analysis-header h1 { color: #2563eb; font-size: 2.5rem; }
                    .content-section { margin: 20px 0; }
                    .competitor-card { margin-bottom: 25px; padding: 20px; border: 1px solid #ddd; border-radius: 8px; background: white; }
                    .competitor-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }
                    .competitor-name { font-size: 1.3rem; font-weight: 600; color: #059669; }
                    .competitor-type { background: #e0f2fe; color: #0277bd; padding: 4px 12px; border-radius: 16px; font-size: 0.85rem; }
                    .swot-matrix { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 20px 0; }
                    .swot-quadrant { background: #f8fafc; border-radius: 8px; padding: 20px; border: 1px solid #e5e7eb; }
                    .swot-quadrant.strengths h4 { color: #22c55e; }
                    .swot-quadrant.weaknesses h4 { color: #ef4444; }
                    .swot-quadrant.opportunities h4 { color: #3b82f6; }
                    .swot-quadrant.threats h4 { color: #f59e0b; }
                    .comparison-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                    .comparison-table th, .comparison-table td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
                    .comparison-table th { background: #f3f4f6; font-weight: 600; }
                    .key-insights { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 24px; margin: 24px 0; }
                    .insight-item { background: white; border-radius: 8px; padding: 16px; margin-bottom: 12px; }
                    .recommendations { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; padding: 24px; margin: 24px 0; }
                    .recommendation-item { background: white; border-radius: 8px; padding: 16px; margin-bottom: 12px; }
                </style>
            </head>
            <body>
                ${htmlContent}
            </body>
            </html>
        `;
        
        const blob = new Blob([fullHtml], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'competitive-analysis.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showToast('HTML analysis exported!', 'success');
    }
}

function resetForm() {
    // Reset all forms
    const forms = document.querySelectorAll('form');
    forms.forEach(form => form.reset());
    
    // Reset all input fields
    const inputs = document.querySelectorAll('input, select, textarea');
    inputs.forEach(input => input.value = '');
    
    // Reset character counters
    const charCounts = document.querySelectorAll('.char-count');
    charCounts.forEach(counter => {
        counter.textContent = '0 characters';
    });
    
    // Hide output section
    document.getElementById('output-section').style.display = 'none';
    
    // Reset to first mode
    switchMode('comprehensive');
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    showToast('Form reset successfully!', 'success');
}

// Toast Notifications
function setupToastContainer() {
    if (!document.getElementById('toast-container')) {
        const toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        document.body.appendChild(toastContainer);
    }
}

function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 3000);
}
