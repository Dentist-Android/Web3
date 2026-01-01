// THE TESLA CORE ENGINE
const canvas = document.getElementById('voltage-canvas');
const ctx = canvas.getContext('2d');
const core = document.getElementById('core');
const img = document.getElementById('hedgy-img');
const flash = document.querySelector('.flash-overlay');

let width, height;
let center = { x: 0, y: 0 };
let bolts = [];

// Setup
function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const rect = core.getBoundingClientRect();
    center.x = rect.left + rect.width / 2;
    center.y = rect.top + rect.height / 2;
}

window.addEventListener('resize', resize);
window.onload = resize;

// --- Lightning Generation Logic ---
class Bolt {
    constructor(startX, startY, targetX, targetY, color) {
        this.segments = [];
        this.life = 15; // Frames to live
        this.color = color;
        this.generate(startX, startY, targetX, targetY);
    }

    generate(x1, y1, x2, y2) {
        const distance = Math.hypot(x2 - x1, y2 - y1);
        const steps = distance / 10; // Density
        let currentX = x1;
        let currentY = y1;

        for (let i = 0; i <= steps; i++) {
            // Move towards target roughly
            const t = i / steps;
            const nextX = x1 + (x2 - x1) * t;
            const nextY = y1 + (y2 - y1) * t;

            // Add chaos (jaggedness)
            const jitter = (Math.random() - 0.5) * 40;

            this.segments.push({
                x: nextX + (i === 0 || i === steps ? 0 : jitter), // Lock ends
                y: nextY + (i === 0 || i === steps ? 0 : jitter)
            });
        }
    }

    draw() {
        if (this.life <= 0) return;

        ctx.beginPath();
        ctx.strokeStyle = this.color;
        ctx.lineWidth = Math.random() * 3 + 1;
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.color;

        ctx.moveTo(this.segments[0].x, this.segments[0].y);
        for (let i = 1; i < this.segments.length; i++) {
            ctx.lineTo(this.segments[i].x, this.segments[i].y);
        }

        ctx.globalAlpha = this.life / 15; // Fade out
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Secondary thin bolt (Core)
        ctx.beginPath();
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#fff';
        ctx.moveTo(this.segments[0].x, this.segments[0].y);
        for (let i = 1; i < this.segments.length; i++) {
            ctx.lineTo(this.segments[i].x, this.segments[i].y);
        }
        ctx.stroke();

        this.life--;
    }
}

// --- Interaction ---

// 1. Discharge on Click
core.addEventListener('mousedown', (e) => {
    discharge(e.clientX, e.clientY);
});

// Also trigger on spacebar
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') discharge(center.x, center.y);
});

function discharge(originX, originY) {
    // 1. Visual Shake
    document.body.classList.add('shake-hard');
    setTimeout(() => document.body.classList.remove('shake-hard'), 200);

    // 2. Flash Screen
    flash.style.opacity = '0.8';
    setTimeout(() => flash.style.opacity = '0', 100);

    // 3. Create Lightning Bolts (Explosion)
    for (let i = 0; i < 20; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.max(width, height); // Shoot off screen
        const targetX = center.x + Math.cos(angle) * dist;
        const targetY = center.y + Math.sin(angle) * dist;

        const color = Math.random() > 0.5 ? '#00F0FF' : '#FFDE00';
        bolts.push(new Bolt(center.x, center.y, targetX, targetY, color));
    }
}

// 2. Idle Sparks (Random discharges)
setInterval(() => {
    if (Math.random() > 0.7) {
        // Small spark around the core
        const angle = Math.random() * Math.PI * 2;
        const r = 250;
        const targetX = center.x + Math.cos(angle) * r;
        const targetY = center.y + Math.sin(angle) * r;
        bolts.push(new Bolt(center.x, center.y, targetX, targetY, '#00F0FF'));
    }
}, 200);

// --- Animation Loop ---
function animate() {
    ctx.clearRect(0, 0, width, height);

    // Filter out dead bolts
    bolts = bolts.filter(b => b.life > 0);

    bolts.forEach(b => b.draw());

    requestAnimationFrame(animate);
}

animate();
