class PacManGame {
    constructor() {
        this.gameBoard = document.getElementById('game-board');
        this.currentScoreElement = document.getElementById('current-score');
        this.highScoreElement = document.getElementById('high-score');
        this.livesContainer = document.getElementById('lives-container');
        this.gameStatus = document.getElementById('game-status');
        this.restartBtn = document.getElementById('restart-btn');
        
        // Game state
        this.score = 0;
        this.lives = 3;
        this.gameRunning = false;
        this.gameWon = false;
        
        // Grid dimensions
        this.gridWidth = 25;
        this.gridHeight = 17;
        
        // Game entities
        this.pacman = { x: 12, y: 13, direction: 'right' };
        this.ghost = { x: 12, y: 5, direction: 'right' };
        
        // Maze layout (1 = wall, 0 = dot, 2 = empty space)
        this.maze = [
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,1,1,1,0,1,1,1,1,1,0,1,0,1,1,1,1,1,0,1,1,1,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,1,1,1,0,1,0,1,1,1,1,1,1,1,1,1,0,1,0,1,1,1,0,1],
            [1,0,0,0,0,0,1,0,0,0,0,0,2,0,0,0,0,0,1,0,0,0,0,0,1],
            [1,1,1,1,1,0,1,1,1,1,1,2,2,2,1,1,1,1,1,0,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,2,2,2,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,0,1,2,1,1,2,2,2,2,2,1,1,2,1,0,1,1,1,1,1],
            [1,0,0,0,0,0,2,2,1,2,2,2,2,2,2,2,1,2,2,0,0,0,0,0,1],
            [1,1,1,1,1,0,1,2,1,2,2,2,2,2,2,2,1,2,1,0,1,1,1,1,1],
            [1,0,0,0,0,0,1,2,1,1,1,1,1,1,1,1,1,2,1,0,0,0,0,0,1],
            [1,1,1,1,1,0,1,2,2,2,2,2,2,2,2,2,2,2,1,0,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,1,1,1,0,1,1,1,1,1,0,1,0,1,1,1,1,1,0,1,1,1,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
        ];
        
        this.originalMaze = JSON.parse(JSON.stringify(this.maze));
        this.totalDots = 0;
        this.dotsEaten = 0;
        
        this.init();
    }
    
    init() {
        this.countDots();
        this.createMaze();
        this.bindEvents();
        this.loadHighScore();
        this.startGame();
        this.updateDisplay();
    }
    
    countDots() {
        this.totalDots = 0;
        for (let row of this.maze) {
            for (let cell of row) {
                if (cell === 0) this.totalDots++;
            }
        }
    }
    
    createMaze() {
        this.gameBoard.innerHTML = '';
        
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.id = `cell-${x}-${y}`;
                
                if (this.maze[y][x] === 1) {
                    cell.classList.add('wall');
                } else if (this.maze[y][x] === 0) {
                    cell.classList.add('dot');
                }
                
                this.gameBoard.appendChild(cell);
            }
        }
        
        this.createPacman();
        this.createGhost();
    }
    
    createPacman() {
        const pacmanElement = document.createElement('div');
        pacmanElement.className = 'pacman right';
        pacmanElement.id = 'pacman';
        
        const cell = document.getElementById(`cell-${this.pacman.x}-${this.pacman.y}`);
        cell.appendChild(pacmanElement);
    }
    
    createGhost() {
        const ghostElement = document.createElement('div');
        ghostElement.className = 'ghost';
        ghostElement.id = 'ghost';
        
        const cell = document.getElementById(`cell-${this.ghost.x}-${this.ghost.y}`);
        cell.appendChild(ghostElement);
    }
    
    bindEvents() {
        document.addEventListener('keydown', (e) => {
            if (!this.gameRunning) return;
            
            let newDirection = this.pacman.direction;
            
            switch(e.key) {
                case 'ArrowUp':
                    newDirection = 'up';
                    break;
                case 'ArrowDown':
                    newDirection = 'down';
                    break;
                case 'ArrowLeft':
                    newDirection = 'left';
                    break;
                case 'ArrowRight':
                    newDirection = 'right';
                    break;
            }
            
            this.pacman.direction = newDirection;
            e.preventDefault();
        });
        
        this.restartBtn.addEventListener('click', () => {
            this.resetGame();
        });
    }
    
    startGame() {
        this.gameRunning = true;
        this.gameLoop();
    }
    
    gameLoop() {
        if (!this.gameRunning) return;
        
        this.movePacman();
        this.moveGhost();
        this.checkCollisions();
        this.updateDisplay();
        
        if (this.gameRunning) {
            setTimeout(() => this.gameLoop(), 200);
        }
    }
    
    movePacman() {
        const directions = {
            'up': { x: 0, y: -1 },
            'down': { x: 0, y: 1 },
            'left': { x: -1, y: 0 },
            'right': { x: 1, y: 0 }
        };
        
        const dir = directions[this.pacman.direction];
        const newX = this.pacman.x + dir.x;
        const newY = this.pacman.y + dir.y;
        
        // Check boundaries and walls
        if (newX >= 0 && newX < this.gridWidth && 
            newY >= 0 && newY < this.gridHeight && 
            this.maze[newY][newX] !== 1) {
            
            // Remove pacman from current position
            const currentCell = document.getElementById(`cell-${this.pacman.x}-${this.pacman.y}`);
            const pacmanElement = currentCell.querySelector('#pacman');
            if (pacmanElement) currentCell.removeChild(pacmanElement);
            
            // Update position
            this.pacman.x = newX;
            this.pacman.y = newY;
            
            // Check if eating dot
            if (this.maze[newY][newX] === 0) {
                this.maze[newY][newX] = 2; // Mark as eaten
                this.score += 10;
                this.dotsEaten++;
                
                // Remove dot visual
                const newCell = document.getElementById(`cell-${newX}-${newY}`);
                newCell.classList.remove('dot');
                
                // Add eating animation
                const newPacman = document.createElement('div');
                newPacman.className = `pacman ${this.pacman.direction} eating`;
                newPacman.id = 'pacman';
                newCell.appendChild(newPacman);
                
                // Check win condition
                if (this.dotsEaten >= this.totalDots) {
                    this.winGame();
                    return;
                }
            } else {
                // Place pacman in new position
                const newCell = document.getElementById(`cell-${newX}-${newY}`);
                const newPacman = document.createElement('div');
                newPacman.className = `pacman ${this.pacman.direction}`;
                newPacman.id = 'pacman';
                newCell.appendChild(newPacman);
            }
        }
    }
    
    moveGhost() {
        const directions = ['up', 'down', 'left', 'right'];
        const directionMap = {
            'up': { x: 0, y: -1 },
            'down': { x: 0, y: 1 },
            'left': { x: -1, y: 0 },
            'right': { x: 1, y: 0 }
        };
        
        // Simple AI: move towards Pacman with some randomness
        let bestDirection = this.ghost.direction;
        let shortestDistance = Infinity;
        
        for (let direction of directions) {
            const dir = directionMap[direction];
            const newX = this.ghost.x + dir.x;
            const newY = this.ghost.y + dir.y;
            
            // Check if move is valid
            if (newX >= 0 && newX < this.gridWidth && 
                newY >= 0 && newY < this.gridHeight && 
                this.maze[newY][newX] !== 1) {
                
                // Calculate distance to Pacman
                const distance = Math.abs(newX - this.pacman.x) + Math.abs(newY - this.pacman.y);
                
                // Add some randomness (70% chance to pursue, 30% random)
                if (Math.random() < 0.7) {
                    if (distance < shortestDistance) {
                        shortestDistance = distance;
                        bestDirection = direction;
                    }
                } else {
                    bestDirection = direction;
                }
            }
        }
        
        // Move ghost
        const dir = directionMap[bestDirection];
        const newX = this.ghost.x + dir.x;
        const newY = this.ghost.y + dir.y;
        
        if (newX >= 0 && newX < this.gridWidth && 
            newY >= 0 && newY < this.gridHeight && 
            this.maze[newY][newX] !== 1) {
            
            // Remove ghost from current position
            const currentCell = document.getElementById(`cell-${this.ghost.x}-${this.ghost.y}`);
            const ghostElement = currentCell.querySelector('#ghost');
            if (ghostElement) currentCell.removeChild(ghostElement);
            
            // Update position
            this.ghost.x = newX;
            this.ghost.y = newY;
            this.ghost.direction = bestDirection;
            
            // Place ghost in new position
            const newCell = document.getElementById(`cell-${newX}-${newY}`);
            const newGhost = document.createElement('div');
            newGhost.className = 'ghost';
            newGhost.id = 'ghost';
            newCell.appendChild(newGhost);
        }
    }
    
    checkCollisions() {
        // Check if Pacman and Ghost are in the same cell
        if (this.pacman.x === this.ghost.x && this.pacman.y === this.ghost.y) {
            this.loseLife();
        }
    }
    
    loseLife() {
        this.lives--;
        this.updateLives();
        
        if (this.lives <= 0) {
            this.gameOver();
        } else {
            // Reset positions
            this.pacman.x = 12;
            this.pacman.y = 13;
            this.pacman.direction = 'right';
            this.ghost.x = 12;
            this.ghost.y = 5;
            this.ghost.direction = 'right';
            
            // Recreate entities
            this.removeEntity('pacman');
            this.removeEntity('ghost');
            this.createPacman();
            this.createGhost();
            
            this.gameStatus.textContent = 'Life lost! Keep going!';
        }
    }
    
    removeEntity(id) {
        const entity = document.getElementById(id);
        if (entity) entity.remove();
    }
    
    winGame() {
        this.gameRunning = false;
        this.gameWon = true;
        this.updateHighScore();
        
        const winMessage = document.createElement('div');
        winMessage.className = 'game-won';
        winMessage.innerHTML = `
            <h2>🎉 CONGRATULATIONS! 🎉</h2>
            <p>You ate all the dots!</p>
            <p>Final Score: ${this.score}</p>
            <button onclick="location.reload()">Play Again</button>
        `;
        this.gameBoard.appendChild(winMessage);
        
        this.gameStatus.textContent = 'YOU WON! 🎉';
    }
    
    gameOver() {
        this.gameRunning = false;
        this.updateHighScore();
        
        const gameOverMessage = document.createElement('div');
        gameOverMessage.className = 'game-over';
        gameOverMessage.innerHTML = `
            <h2>💀 GAME OVER 💀</h2>
            <p>The ghost caught you!</p>
            <p>Final Score: ${this.score}</p>
            <button onclick="location.reload()">Try Again</button>
        `;
        this.gameBoard.appendChild(gameOverMessage);
        
        this.gameStatus.textContent = 'GAME OVER!';
    }
    
    resetGame() {
        this.score = 0;
        this.lives = 3;
        this.dotsEaten = 0;
        this.gameRunning = false;
        this.gameWon = false;
        
        // Reset positions
        this.pacman = { x: 12, y: 13, direction: 'right' };
        this.ghost = { x: 12, y: 5, direction: 'right' };
        
        // Reset maze
        this.maze = JSON.parse(JSON.stringify(this.originalMaze));
        
        this.createMaze();
        this.updateDisplay();
        this.updateLives();
        this.startGame();
        
        this.gameStatus.textContent = 'Use arrow keys to move!';
    }
    
    updateDisplay() {
        this.currentScoreElement.textContent = this.score.toString().padStart(5, '0');
    }
    
    updateLives() {
        this.livesContainer.innerHTML = '';
        for (let i = 0; i < this.lives; i++) {
            const life = document.createElement('span');
            life.className = 'life';
            life.textContent = '🟡';
            this.livesContainer.appendChild(life);
        }
    }
    
    loadHighScore() {
        const savedHighScore = localStorage.getItem('pacman-high-score');
        if (savedHighScore) {
            this.highScoreElement.textContent = savedHighScore;
        }
    }
    
    updateHighScore() {
        const currentHigh = parseInt(this.highScoreElement.textContent);
        if (this.score > currentHigh) {
            this.highScoreElement.textContent = this.score.toString().padStart(5, '0');
            localStorage.setItem('pacman-high-score', this.score.toString().padStart(5, '0'));
        }
    }
}

// Start the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new PacManGame();
});
