// Game canvas and context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game state
let gameRunning = true;
let score = 0;
let gameSpeed = 1;
let dogsSpeedIncreased = false; // Track if dogs have been sped up at 25k points



// Game objects
const cat = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: 20.4, // Increased by 2% (20 * 1.02)
    speed: 3,
    direction: { x: 0, y: 0 },
    color: '#FFA500'
};

const dogs = [];
const treats = [];
const walls = [];

// Magic treat state
let magicTreat = null;
let magicTreatActive = false;
let magicTreatTimeout = null;
let magicTreatEffectTimeout = null;
let canEatDogs = false;
let lastMagicScore = 0;
let pendingMagicTreat = false;
let eatenDogsRespawnTimers = [];

// Green treat state
let greenTreatActive = false;
let greenTreat = null;
let greenTreatTimeout = null;
let greenTreatEffectTimeout = null;
let greenTreatEligible = false;
let greenTreatLastScore = 0;
let removedDogs = [];

// Red treat and bird state
let redTreats = []; // Array to hold multiple red treats
let redTreatTimeout = null;
let birdActive = false;
let bird = null;
let lastRedTreatScore = 0;

// Bouncing image state
let bouncingImageActive = false;
let bouncingImage = null;
let bouncingImageImg = null;
let bouncingImageDirection = { x: 1, y: 1 };
let bouncingImageSpeed = 3;
let lastBouncingImageScore = 0;

// Load the bouncing image
bouncingImageImg = new Image();
bouncingImageImg.src = 'cocbg.svg';

// Load the cat image
const catImg = new Image();
catImg.src = 'cocbg.svg';

// Load the red bird image
const redBirdImg = new Image();
redBirdImg.src = 'rebird.svg';



// Initialize game
function initGame() {
    // Create walls
    createWalls();
    
    // Create initial treats
    for (let i = 0; i < 17; i++) { // Increased by 10% (15 + 10% = 16.5, rounded to 17)
        createTreat();
    }
    
    // Create initial dogs
    for (let i = 0; i < 4; i++) {
        createDog();
    }
}

// Create walls around the game area
function createWalls() {
    const wallThickness = 20;
    
    // Top wall
    walls.push({ x: 0, y: 0, width: canvas.width, height: wallThickness });
    // Bottom wall
    walls.push({ x: 0, y: canvas.height - wallThickness, width: canvas.width, height: wallThickness });
    // Left wall
    walls.push({ x: 0, y: 0, width: wallThickness, height: canvas.height });
    // Right wall
    walls.push({ x: canvas.width - wallThickness, y: 0, width: wallThickness, height: canvas.height });
    
    // Add some internal obstacles
    walls.push({ x: 200, y: 150, width: 100, height: 20 });
    walls.push({ x: 500, y: 300, width: 100, height: 20 });
    walls.push({ x: 300, y: 450, width: 100, height: 20 });
}

// Create a new treat at random position
function createTreat() {
    let x, y;
    do {
        x = Math.random() * (canvas.width - 40) + 20;
        y = Math.random() * (canvas.height - 40) + 20;
    } while (isCollidingWithWalls(x, y, 10) || isCollidingWithCat(x, y, 10));
    
    treats.push({
        x: x,
        y: y,
        size: 8,
        color: '#FFD700',
        collected: false
    });
}

// Create a new dog at random position
function createDog() {
    let x, y;
    do {
        x = Math.random() * (canvas.width - 40) + 20;
        y = Math.random() * (canvas.height - 40) + 20;
    } while (isCollidingWithWalls(x, y, 20) || isCollidingWithCat(x, y, 30));
    
    let baseSpeed = (1.5 + Math.random() * 1) * 0.75; // Reduced by 25%
    if (dogsSpeedIncreased) {
        baseSpeed *= 1.35; // Apply 35% speed increase if milestone reached
    }
    dogs.push({
        x: x,
        y: y,
        size: 20,
        speed: baseSpeed,
        direction: { x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2 },
        color: '#8B4513'
    });
}

// Check collision with walls
function isCollidingWithWalls(x, y, size) {
    for (let wall of walls) {
        if (x < wall.x + wall.width && x + size > wall.x &&
            y < wall.y + wall.height && y + size > wall.y) {
            return true;
        }
    }
    return false;
}

// Check collision with cat
function isCollidingWithCat(x, y, size) {
    const distance = Math.sqrt((x - cat.x) ** 2 + (y - cat.y) ** 2);
    return distance < (cat.size + size) / 2;
}

// Update cat movement
function updateCat() {
    const newX = cat.x + cat.direction.x * cat.speed;
    const newY = cat.y + cat.direction.y * cat.speed;
    
    // Check wall collision
    if (!isCollidingWithWalls(newX, newY, cat.size)) {
        cat.x = newX;
        cat.y = newY;
    }
    
    // Keep cat within bounds
    cat.x = Math.max(cat.size/2, Math.min(canvas.width - cat.size/2, cat.x));
    cat.y = Math.max(cat.size/2, Math.min(canvas.height - cat.size/2, cat.y));
}

// Update dogs
function updateDogs() {
    for (let dog of dogs) {
        // Simple AI: move towards cat with some randomness
        const dx = cat.x - dog.x;
        const dy = cat.y - dog.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
            dog.direction.x = (dx / distance) * 0.7 + (Math.random() - 0.5) * 0.3;
            dog.direction.y = (dy / distance) * 0.7 + (Math.random() - 0.5) * 0.3;
        }
        
        // Normalize direction
        const dirLength = Math.sqrt(dog.direction.x ** 2 + dog.direction.y ** 2);
        if (dirLength > 0) {
            dog.direction.x /= dirLength;
            dog.direction.y /= dirLength;
        }
        
        // Move dog
        const newX = dog.x + dog.direction.x * dog.speed;
        const newY = dog.y + dog.direction.y * dog.speed;
        
        if (!isCollidingWithWalls(newX, newY, dog.size)) {
            dog.x = newX;
            dog.y = newY;
        } else {
            // Bounce off walls
            dog.direction.x *= -1;
            dog.direction.y *= -1;
        }
        
        // Keep dogs within bounds
        dog.x = Math.max(dog.size/2, Math.min(canvas.width - dog.size/2, dog.x));
        dog.y = Math.max(dog.size/2, Math.min(canvas.height - dog.size/2, dog.y));
    }
}

// Check collisions
function checkCollisions() {
    // Check treat collisions
    for (let treat of treats) {
        if (!treat.collected) {
            const distance = Math.sqrt((cat.x - treat.x) ** 2 + (cat.y - treat.y) ** 2);
            if (distance < (cat.size + treat.size) / 2) {
                treat.collected = true;
                score += 10;
                document.getElementById('score').textContent = score;
                
                // Create new treat
                setTimeout(() => {
                    createTreat();
                }, 1000);
                checkMagicTreatTrigger();
                checkGreenTreatTrigger();
                checkRedTreatTrigger();
                checkBouncingImageTrigger();
                checkDogsSpeedIncrease();
            }
        }
    }
    

    
    // Check dog collisions
    for (let i = dogs.length - 1; i >= 0; i--) {
        const dog = dogs[i];
        const distance = Math.sqrt((cat.x - dog.x) ** 2 + (cat.y - dog.y) ** 2);
        if (distance < (cat.size + dog.size) / 2) {
            if (canEatDogs) {
                // Eat the dog
                const respawnDog = { ...dog };
                dogs.splice(i, 1);
                score += 50;
                if (magicTreatActive || (magicTreat && !magicTreatActive && canEatDogs)) {
                    score += 15; // Bonus points for eating a dog during magic treat
                }
                document.getElementById('score').textContent = score;
                eatenDogsRespawnTimers.push(setTimeout(() => {
                    if (gameRunning) dogs.push({
                        x: Math.random() * (canvas.width - 40) + 20,
                        y: Math.random() * (canvas.height - 40) + 20,
                        size: respawnDog.size,
                        speed: respawnDog.speed,
                        direction: { x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2 },
                        color: respawnDog.color
                    });
                }, 5000));
            } else {
            gameOver();
        }
    }
    }
    // Check magic treat collision
    checkMagicTreatCollision();
    // Check green treat collision
    checkGreenTreatCollision();
    checkRedTreatCollision();
    checkBirdCollision();
    checkBouncingImageCollision();
}

// Draw cat
function drawCat() {
    if (catImg.complete) {
        ctx.save();
        // Draw the cat image centered on the cat's position
        const imageSize = cat.size * 1.725; // Make the image 15% larger (1.5 * 1.15 = 1.725)
        ctx.drawImage(catImg, cat.x - imageSize/2, cat.y - imageSize/2, imageSize, imageSize);
        ctx.restore();
    } else {
        // Fallback to original cat drawing if image hasn't loaded yet
        ctx.save();
        ctx.fillStyle = cat.color;
        ctx.beginPath();
        ctx.arc(cat.x, cat.y, cat.size/2, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw cat ears
        ctx.fillStyle = '#FF8C00';
        ctx.beginPath();
        ctx.moveTo(cat.x - 8, cat.y - 12);
        ctx.lineTo(cat.x - 12, cat.y - 20);
        ctx.lineTo(cat.x - 4, cat.y - 12);
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(cat.x + 8, cat.y - 12);
        ctx.lineTo(cat.x + 12, cat.y - 20);
        ctx.lineTo(cat.x + 4, cat.y - 12);
        ctx.fill();
        
        // Draw cat eyes
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(cat.x - 5, cat.y - 3, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cat.x + 5, cat.y - 3, 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
}

// Draw dogs
function drawDogs() {
    for (let dog of dogs) {
        ctx.save();
        ctx.fillStyle = dog.color;
        ctx.beginPath();
        ctx.arc(dog.x, dog.y, dog.size/2, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw dog ears
        ctx.fillStyle = '#654321';
        ctx.beginPath();
        ctx.arc(dog.x - 8, dog.y - 8, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(dog.x + 8, dog.y - 8, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw dog eyes
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(dog.x - 4, dog.y - 2, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(dog.x + 4, dog.y - 2, 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
}

// Draw treats
function drawTreats() {
    for (let treat of treats) {
        if (!treat.collected) {
            ctx.save();
            ctx.fillStyle = treat.color;
            ctx.beginPath();
            ctx.arc(treat.x, treat.y, treat.size/2, 0, Math.PI * 2);
            ctx.fill();
            
            // Add sparkle effect
            ctx.strokeStyle = '#FFF';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(treat.x - 6, treat.y);
            ctx.lineTo(treat.x + 6, treat.y);
            ctx.moveTo(treat.x, treat.y - 6);
            ctx.lineTo(treat.x, treat.y + 6);
            ctx.stroke();
            
            ctx.restore();
        }
    }
}

// Draw walls
function drawWalls() {
    ctx.save();
    ctx.fillStyle = '#4169E1';
    for (let wall of walls) {
        ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
    }
    ctx.restore();
}

// Game over function
function gameOver() {
    gameRunning = false;
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOver').style.display = 'block';
    document.getElementById('initialsForm').style.display = 'block';
    setupInitialsForm();
    
    // Always show high scores at game over
    setTimeout(() => {
        showHighScores();
    }, 100);
}

// Restart game function
function restartGame() {
    // Always reload the page for a full reset, ensuring all state is cleared
    window.location.reload();
}

const magicTreatLabels = ['$COC', '$PCOIN', '$TURBO', '$BONGA'];

function spawnMagicTreatAnywhere() {
    let x, y;
    do {
        x = Math.random() * (canvas.width - 80) + 40;
        y = Math.random() * (canvas.height - 80) + 40;
    } while (isCollidingWithWalls(x, y, 40) || isCollidingWithCat(x, y, 40));
    magicTreat = {
        x: x,
        y: y,
        size: 40,
        color: '#A020F0', // purple
        active: true,
        label: magicTreatLabels[Math.floor(Math.random() * magicTreatLabels.length)]
    };
    magicTreatActive = true;
    // Remove after 4.2 seconds if not collected (5% longer)
    magicTreatTimeout = setTimeout(() => {
        magicTreatActive = false;
        magicTreat = null;
        scheduleNextMagicTreatRandom();
    }, 4200);
}

function scheduleNextMagicTreatRandom() {
    // Appear at random interval between 3 and 7 seconds
    const delay = 3000 + Math.random() * 4000;
    setTimeout(() => {
        pendingMagicTreat = false;
        spawnMagicTreatAnywhere();
    }, delay);
}

function checkMagicTreatTrigger() {
    // Only spawn if not already active and at 50 or 100 point intervals
    if (!magicTreatActive && !pendingMagicTreat && score > 0 && (score % 50 === 0 || score % 100 === 0) && score !== lastMagicScore) {
        lastMagicScore = score;
        spawnMagicTreatAnywhere();
    }
}

function drawMagicTreat() {
    if (magicTreatActive && magicTreat) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(magicTreat.x, magicTreat.y, magicTreat.size/2, 0, Math.PI * 2);
        ctx.fillStyle = magicTreat.color;
        ctx.shadowColor = '#fff';
        ctx.shadowBlur = 15;
        ctx.fill();
        ctx.restore();
        // Draw label
        ctx.save();
        ctx.font = 'bold 13px Arial';
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(magicTreat.label, magicTreat.x, magicTreat.y);
        ctx.restore();
    }
}

function checkMagicTreatCollision() {
    if (magicTreatActive && magicTreat) {
        const distance = Math.sqrt((cat.x - magicTreat.x) ** 2 + (cat.y - magicTreat.y) ** 2);
        if (distance < (cat.size + magicTreat.size) / 2) {
            magicTreatActive = false;
            magicTreat = null;
            canEatDogs = true;
            if (magicTreatTimeout) clearTimeout(magicTreatTimeout);
            // End effect after 3 seconds
            if (magicTreatEffectTimeout) clearTimeout(magicTreatEffectTimeout);
            magicTreatEffectTimeout = setTimeout(() => {
                canEatDogs = false;
            }, 3000);
            // Schedule next magic treat at random interval
            pendingMagicTreat = true;
            scheduleNextMagicTreatRandom();
        }
    }
}

function checkGreenTreatTrigger() {
    // At 1000 and every 2000 points after
    if (!greenTreatActive && !greenTreatEligible && score >= 1000 && ((score - 1000) % 2000 === 0) && score !== greenTreatLastScore) {
        greenTreatLastScore = score;
        spawnGreenTreat();
    }
}

function spawnGreenTreat() {
    greenTreat = {
        x: canvas.width / 2,
        y: canvas.height / 2,
        size: 60,
        color: '#39e639', // green
        label: 'Super $COC Catnip',
        active: true
    };
    greenTreatActive = true;
    greenTreatEligible = true;
    greenTreatTimeout = setTimeout(() => {
        greenTreatActive = false;
        greenTreat = null;
        greenTreatEligible = false;
    }, 5000);
}

function drawGreenTreat() {
    if (greenTreatActive && greenTreat) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(greenTreat.x, greenTreat.y, greenTreat.size/2, 0, Math.PI * 2);
        ctx.fillStyle = greenTreat.color;
        ctx.shadowColor = '#fff';
        ctx.shadowBlur = 20;
        ctx.fill();
        ctx.restore();
        // Draw label
        ctx.save();
        ctx.font = 'bold 16px Arial';
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(greenTreat.label, greenTreat.x, greenTreat.y);
        ctx.restore();
    }
}

function checkGreenTreatCollision() {
    if (greenTreatActive && greenTreat) {
        const distance = Math.sqrt((cat.x - greenTreat.x) ** 2 + (cat.y - greenTreat.y) ** 2);
        if (distance < (cat.size + greenTreat.size) / 2) {
            greenTreatActive = false;
            greenTreat = null;
            greenTreatEligible = false;
            // Remove all dogs for 10 seconds
            removedDogs = dogs.splice(0, dogs.length);
            greenTreatEffectTimeout = setTimeout(() => {
                if (gameRunning) dogs.push(...removedDogs);
                removedDogs = [];
            }, 10000);
            if (greenTreatTimeout) clearTimeout(greenTreatTimeout);
        }
    }
}

function checkRedTreatTrigger() {
    // MANDATORY spawn at 350 and 5000 points
    const currentScore = Math.floor(score);
    
    // Debug logging for score tracking
    if (currentScore >= 340 && currentScore <= 360) {
        console.log('Score near 350:', currentScore, 'Last red treat score:', lastRedTreatScore, 'Red treats active:', redTreats.length);
    }
    
    // MANDATORY: Force spawn at exactly 350 points
    if (currentScore === 350 && currentScore !== lastRedTreatScore) {
        lastRedTreatScore = score;
        console.log('🎯 MANDATORY RED TREAT TRIGGER at 350 points!'); // Debug log
        console.log('🔍 Trigger conditions met: score=350, lastRedTreatScore was', lastRedTreatScore);
        
        // Clear any existing red treats to ensure fresh spawn
        redTreats.length = 0;
        console.log('🧹 Cleared existing red treats');
        
        // Force spawn 2 red treats
        console.log('🚀 FORCE SPAWNING 2 red treats at 350 points...'); // Debug log
        spawnRedTreat();
        spawnRedTreat();
        console.log('✅ MANDATORY: Successfully spawned 2 red treats at 350 points'); // Debug log
        console.log('📊 Red treats array length after spawn:', redTreats.length);
        
        // Double-check they were spawned
        setTimeout(() => {
            console.log('🔍 Verification: Red treats active after spawn:', redTreats.length);
            if (redTreats.length === 0) {
                console.log('🚨 ALERT: Red treats not spawned properly! Forcing spawn again...');
                spawnRedTreat();
                spawnRedTreat();
            }
        }, 100);
    }
    
    // Spawn at 5000 points
    if (currentScore === 5000 && currentScore !== lastRedTreatScore) {
        lastRedTreatScore = score;
        console.log('🎯 Red treat trigger at 5000 points'); // Debug log
        spawnRedTreat();
        console.log('✅ Successfully spawned 1 red treat at 5000 points'); // Debug log
    }
}

function spawnRedTreat() {
    let x, y;
    let attempts = 0;
    const maxAttempts = 50; // Prevent infinite loop
    
    do {
        x = Math.random() * (canvas.width - 80) + 40;
        y = Math.random() * (canvas.height - 80) + 40;
        attempts++;
    } while ((isCollidingWithWalls(x, y, 40) || isCollidingWithCat(x, y, 40)) && attempts < maxAttempts);
    
    // If we couldn't find a good position, use a fallback position
    if (attempts >= maxAttempts) {
        x = canvas.width / 2;
        y = canvas.height / 2;
        console.log('Using fallback position for red treat at center');
    }
    
    const newRedTreat = {
        x: x,
        y: y,
        size: 45,
        color: '#FF0000',
        label: '$Dream',
        active: true
    };
    
    redTreats.push(newRedTreat);
    console.log('Red treat spawned at:', x, y, 'Total red treats:', redTreats.length); // Debug log
    
    // Set timeout to remove this specific treat
    setTimeout(() => {
        const index = redTreats.indexOf(newRedTreat);
        if (index > -1) {
            redTreats.splice(index, 1);
            console.log('Red treat removed, remaining:', redTreats.length); // Debug log
        }
    }, 5000);
}

// Special function to spawn red treat at specific coordinates
function spawnRedTreatAt(x, y) {
    // Validate coordinates are within canvas bounds
    if (x < 40 || x > canvas.width - 40 || y < 40 || y > canvas.height - 40) {
        console.log('Invalid coordinates for red treat:', x, y);
        return false;
    }
    
    // Check if position collides with walls or cat
    if (isCollidingWithWalls(x, y, 40) || isCollidingWithCat(x, y, 40)) {
        console.log('Position blocked for red treat:', x, y);
        return false;
    }
    
    const newRedTreat = {
        x: x,
        y: y,
        size: 45,
        color: '#FF0000',
        label: '$Dream',
        active: true
    };
    
    redTreats.push(newRedTreat);
    console.log('Red treat spawned at specific coordinates:', x, y, 'Total red treats:', redTreats.length);
    
    // Set timeout to remove this specific treat
    setTimeout(() => {
        const index = redTreats.indexOf(newRedTreat);
        if (index > -1) {
            redTreats.splice(index, 1);
            console.log('Red treat removed, remaining:', redTreats.length);
        }
    }, 5000);
    
    return true;
}

function spawnBird() {
    const startFromLeft = Math.random() < 0.5;
    bird = {
        x: startFromLeft ? -20 : canvas.width + 20,
        y: Math.random() * (canvas.height - 100) + 50,
        size: 25,
        speed: 5,
        direction: startFromLeft ? 1 : -1
    };
    birdActive = true;
}

function updateBird() {
    if (birdActive && bird) {
        bird.x += bird.speed * bird.direction;
        // Remove bird if it goes off screen
        if (bird.x < -50 || bird.x > canvas.width + 50) {
            birdActive = false;
            bird = null;
        }
    }
}

function drawBird() {
    if (birdActive && bird && redBirdImg.complete) {
        ctx.save();
        // Draw the red bird image centered on the bird's position
        const imageSize = bird.size * 1.7; // Make the image 15% smaller (2 * 0.85 = 1.7)
        ctx.drawImage(redBirdImg, bird.x - imageSize/2, bird.y - imageSize/2, imageSize, imageSize);
        ctx.restore();
    } else if (birdActive && bird) {
        // Fallback to original bird drawing if image hasn't loaded yet
        ctx.save();
        ctx.fillStyle = '#FF0000';
        // Draw bird body
        ctx.beginPath();
        ctx.arc(bird.x, bird.y, bird.size/2, 0, Math.PI * 2);
        ctx.fill();
        // Draw wings
        ctx.beginPath();
        ctx.arc(bird.x - bird.size/2, bird.y - bird.size/4, bird.size/3, 0, Math.PI * 2);
        ctx.arc(bird.x + bird.size/2, bird.y - bird.size/4, bird.size/3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

function drawRedTreat() {
    if (redTreats.length > 0) {
        console.log('Drawing', redTreats.length, 'red treats'); // Debug log
    }
    for (let redTreat of redTreats) {
        if (redTreat.active) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(redTreat.x, redTreat.y, redTreat.size/2, 0, Math.PI * 2);
            ctx.fillStyle = redTreat.color;
            ctx.shadowColor = '#fff';
            ctx.shadowBlur = 15;
            ctx.fill();
            ctx.restore();
            // Draw label
            ctx.save();
            ctx.font = 'bold 14px Arial';
            ctx.fillStyle = '#fff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(redTreat.label, redTreat.x, redTreat.y);
            ctx.restore();
        }
    }
}

function checkRedTreatCollision() {
    for (let i = redTreats.length - 1; i >= 0; i--) {
        const redTreat = redTreats[i];
        if (redTreat.active) {
            const distance = Math.sqrt((cat.x - redTreat.x) ** 2 + (cat.y - redTreat.y) ** 2);
            if (distance < (cat.size + redTreat.size) / 2) {
                redTreats.splice(i, 1); // Remove the collected treat
                spawnBird();
                break; // Only spawn one bird per collision
            }
        }
    }
}

function checkBirdCollision() {
    if (birdActive && bird) {
        const distance = Math.sqrt((cat.x - bird.x) ** 2 + (cat.y - bird.y) ** 2);
        if (distance < (cat.size + bird.size) / 2) {
            birdActive = false;
            bird = null;
            score += 20000;
    document.getElementById('score').textContent = score;
        }
    }
}

function checkDogsSpeedIncrease() {
    // Speed up dogs by 35% at 25,000 points
    if (!dogsSpeedIncreased && score >= 25000) {
        dogsSpeedIncreased = true;
        // Increase speed of all existing dogs by 35%
        for (let dog of dogs) {
            dog.speed *= 1.35;
        }
    }
}





function checkBouncingImageTrigger() {
    // Spawn at 20,500 and 50,000 points
    const currentScore = Math.floor(score);
    if (!bouncingImageActive && (currentScore === 20500 || currentScore === 50000) && currentScore !== lastBouncingImageScore) {
        lastBouncingImageScore = currentScore;
        spawnBouncingImage();
    }
}

function spawnBouncingImage() {
    bouncingImage = {
        x: Math.random() * (canvas.width - 200),
        y: Math.random() * (canvas.height - 200),
        width: 200,
        height: 200
    };
    bouncingImageActive = true;
}

function updateBouncingImage() {
    if (bouncingImageActive && bouncingImage) {
        // Move the image
        bouncingImage.x += bouncingImageSpeed * bouncingImageDirection.x;
        bouncingImage.y += bouncingImageSpeed * bouncingImageDirection.y;
        
        // Bounce off walls
        if (bouncingImage.x <= 0 || bouncingImage.x >= canvas.width - bouncingImage.width) {
            bouncingImageDirection.x *= -1;
        }
        if (bouncingImage.y <= 0 || bouncingImage.y >= canvas.height - bouncingImage.height) {
            bouncingImageDirection.y *= -1;
        }
        
        // Keep image within bounds
        bouncingImage.x = Math.max(0, Math.min(canvas.width - bouncingImage.width, bouncingImage.x));
        bouncingImage.y = Math.max(0, Math.min(canvas.height - bouncingImage.height, bouncingImage.y));
    }
}





function drawBouncingImage() {
    if (bouncingImageActive && bouncingImage && bouncingImageImg.complete) {
        ctx.save();
        ctx.drawImage(bouncingImageImg, bouncingImage.x, bouncingImage.y, bouncingImage.width, bouncingImage.height);
        ctx.restore();
    }
}







function checkBouncingImageCollision() {
    if (bouncingImageActive && bouncingImage) {
        const distance = Math.sqrt((cat.x - bouncingImage.x) ** 2 + (cat.y - bouncingImage.y) ** 2);
        if (distance < (cat.size + bouncingImage.width / 2) && distance < (cat.size + bouncingImage.height / 2)) {
            bouncingImageActive = false;
            bouncingImage = null;
            score += 100000; // Award 100,000 points for collecting the image
            document.getElementById('score').textContent = score;
            // Optionally, you might want to remove the image from the canvas or reset its position
            // For now, it will just disappear.
        }
    }
}

// Enhanced High score logic with multiple storage methods
function getHighScores() {
    // Try multiple storage methods for maximum compatibility
    let scores = [];
    
    // Try localStorage first
    try {
        const localScores = localStorage.getItem('catPacmanHighScores');
        if (localScores) {
            scores = JSON.parse(localScores);
        }
    } catch (e) {
        console.log('localStorage failed, trying sessionStorage');
    }
    
    // Try sessionStorage as backup
    if (scores.length === 0) {
        try {
            const sessionScores = sessionStorage.getItem('catPacmanHighScores');
            if (sessionScores) {
                scores = JSON.parse(sessionScores);
            }
        } catch (e) {
            console.log('sessionStorage failed, using default');
        }
    }
    
    // Validate scores array
    if (!Array.isArray(scores)) {
        scores = [];
    }
    
    return scores;
}

function saveHighScore(initials, score) {
    let scores = getHighScores();
    scores.push({ initials, score, date: new Date().toISOString() });
    scores.sort((a, b) => b.score - a.score);
    
    // Keep top 5 for display, but store all scores securely
    const displayScores = scores.slice(0, 5);
    const allScores = scores.slice(0, 50); // Keep more scores in secure storage
    
    // Create secure encoded backup with anti-cheat measures
    const secureData = {
        scores: allScores,
        checksum: btoa(JSON.stringify(allScores) + 'CATMAN_SECURE_' + Date.now()),
        timestamp: Date.now(),
        version: '1.0'
    };
    
    // Clear existing logs and save new display scores (top 5) to regular storage
    try {
        localStorage.removeItem('catPacmanHighScores');
        sessionStorage.removeItem('catPacmanHighScores');
        localStorage.setItem('catPacmanHighScores', JSON.stringify(displayScores));
    } catch (e) {
        console.log('localStorage save failed, using sessionStorage');
        try {
            sessionStorage.removeItem('catPacmanHighScores');
            sessionStorage.setItem('catPacmanHighScores', JSON.stringify(displayScores));
        } catch (e2) {
            console.log('All storage methods failed');
        }
    }
    
    // Clear and save new secure backup with encoding
    try {
        localStorage.removeItem('catPacmanSecureScores');
        const encodedSecureData = btoa(JSON.stringify(secureData));
        localStorage.setItem('catPacmanSecureScores', encodedSecureData);
        console.log('✅ High score saved and logs cleared');
    } catch (e) {
        console.log('Secure storage failed');
    }
}

function showHighScores() {
    const scores = getHighScores();
    const highScoresDiv = document.getElementById('highScores');
    
    if (!highScoresDiv) {
        console.log('High scores div not found');
        return;
    }
    
    if (scores.length === 0) {
        highScoresDiv.innerHTML = '<b>No High Scores Yet</b><br>Be the first to set a record!';
        highScoresDiv.style.display = 'block';
        return;
    }
    
    // Limit to top 5 scores for display
    const displayScores = scores.slice(0, 5);
    
    const scoresHtml = displayScores.map((s, i) => {
        const rank = i + 1;
        const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}.`;
        return `${medal} ${s.initials.toUpperCase()} - ${s.score.toLocaleString()}`;
    }).join('<br>');
    
    highScoresDiv.innerHTML = '<b>🏆 TOP 5 🏆</b><br>' + scoresHtml;
    highScoresDiv.style.display = 'block';
}

// Secure score validation function
function validateSecureScores() {
    try {
        const encodedData = localStorage.getItem('catPacmanSecureScores');
        if (!encodedData) return true; // No secure data yet
        
        const decodedData = JSON.parse(atob(encodedData));
        const { scores, checksum, timestamp, version } = decodedData;
        
        // Validate checksum
        const expectedChecksum = btoa(JSON.stringify(scores) + 'CATMAN_SECURE_' + timestamp);
        if (checksum !== expectedChecksum) {
            console.log('🚨 SECURITY ALERT: Score data tampering detected!');
            return false;
        }
        
        // Validate timestamp (scores shouldn't be from the future)
        if (timestamp > Date.now()) {
            console.log('🚨 SECURITY ALERT: Invalid timestamp detected!');
            return false;
        }
        
        // Validate score values (reasonable range)
        for (let score of scores) {
            if (score.score < 0 || score.score > 999999999) {
                console.log('🚨 SECURITY ALERT: Invalid score value detected!');
                return false;
            }
        }
        
        return true;
    } catch (e) {
        console.log('🚨 SECURITY ALERT: Secure score validation failed!');
        return false;
    }
}

// Show high scores if available on page load
window.addEventListener('DOMContentLoaded', () => {
    // Validate secure scores before showing
    if (!validateSecureScores()) {
        console.log('🚨 Security validation failed - clearing corrupted data');
        localStorage.removeItem('catPacmanHighScores');
        localStorage.removeItem('catPacmanSecureScores');
    }
    showHighScores();
});

// Show initials form on game over
function setupInitialsForm() {
    const form = document.getElementById('initialsForm');
    if (!form) return;
    form.onsubmit = function(e) {
        e.preventDefault();
        const initialsInput = document.getElementById('initials');
        const initials = (initialsInput.value || '').toUpperCase().slice(0, 3);
        if (/^[A-Z]{3}$/.test(initials)) {
            saveHighScore(initials, score);
            form.style.display = 'none';
            showHighScores();
        } else {
            initialsInput.value = '';
            initialsInput.focus();
        }
    };
}

// Main game loop
function gameLoop() {
    if (!gameRunning) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Update game objects
    updateCat();
    updateDogs();
    updateBird();
    updateBouncingImage();
    checkCollisions();
    
    // Check for red treat triggers every frame
    checkRedTreatTrigger();
    
    // MANDATORY BACKUP: Ensure red treats appear at 350 points
    if (Math.floor(score) === 350 && redTreats.length === 0 && lastRedTreatScore !== 350) {
        console.log('🚨 MANDATORY BACKUP: Forcing red treat spawn at 350 points!');
        lastRedTreatScore = 350;
        spawnRedTreat();
        spawnRedTreat();
    }
    
    // EXTREME BACKUP: Force spawn at any score near 350
    if (Math.floor(score) >= 350 && Math.floor(score) <= 355 && redTreats.length === 0) {
        console.log('🚨🚨 EXTREME BACKUP: Score is 350+ but no red treats! Forcing spawn...');
        lastRedTreatScore = Math.floor(score);
        spawnRedTreat();
        spawnRedTreat();
    }
    
    // Draw everything
    drawWalls();
    drawTreats();
    drawDogs();
    drawCat();
    drawMagicTreat();
    drawGreenTreat();
    drawRedTreat();
    drawBird();
    drawBouncingImage();
    
    // Continue game loop
    requestAnimationFrame(gameLoop);
}

// Handle keyboard input
document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;
    
    switch(e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            cat.direction.y = -1;
            cat.direction.x = 0;
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            cat.direction.y = 1;
            cat.direction.x = 0;
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            cat.direction.x = -1;
            cat.direction.y = 0;
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            cat.direction.x = 1;
            cat.direction.y = 0;
            break;
    }
});

// Handle keyboard release
document.addEventListener('keyup', (e) => {
    switch(e.key) {
        case 'ArrowUp':
        case 'ArrowDown':
        case 'w':
        case 'W':
        case 's':
        case 'S':
            cat.direction.y = 0;
            break;
        case 'ArrowLeft':
        case 'ArrowRight':
        case 'a':
        case 'A':
        case 'd':
        case 'D':
            cat.direction.x = 0;
            break;
    }
});



// Global functions for testing - can be called from browser console
window.spawnRedTreatAt = spawnRedTreatAt;
window.forceRedTreatSpawn = function() {
    console.log('🔧 Force spawning red treats...');
    spawnRedTreat();
    spawnRedTreat();
};
window.checkRedTreatStatus = function() {
    console.log('📊 Red treat status:', {
        score: score,
        lastRedTreatScore: lastRedTreatScore,
        redTreatsActive: redTreats.length,
        birdActive: birdActive
    });
};
window.force350RedTreats = function() {
    console.log('🔧🔧 FORCING 350 POINT RED TREATS...');
    lastRedTreatScore = 0; // Reset the trigger
    score = 349; // Set score to 349
    console.log('Score set to 349, next treat collection should trigger red treats');
};
window.debugRedTreats = function() {
    console.log('🔍 RED TREAT DEBUG INFO:');
    console.log('- Current score:', score);
    console.log('- Last red treat score:', lastRedTreatScore);
    console.log('- Red treats active:', redTreats.length);
    console.log('- Bird active:', birdActive);
    console.log('- Game running:', gameRunning);
    console.log('- Score >= 350:', score >= 350);
    console.log('- Score === 350:', score === 350);
    console.log('- Should trigger:', score === 350 && lastRedTreatScore !== 350);
};

// Start the game
console.log('🎮 Cat-Pacman Game Starting...');
initGame();
console.log('✅ Game initialized successfully');
gameLoop();
console.log('✅ Game loop started'); 