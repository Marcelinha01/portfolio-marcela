// ================== THEME TOGGLE ==================
const html = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = themeToggle ? themeToggle.querySelector('span') : null;

// Start always in dark mode
html.setAttribute('data-theme', 'dark');
updateIcon('dark');

function toggleTheme() {
    const current = html.getAttribute('data-theme');
    const next = current === 'light' ? 'dark' : 'light';
    
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateIcon(next);
    resize();
    initParticles();
}

function updateIcon(theme) {
    if (themeIcon) {
        themeIcon.textContent = theme === 'light' ? '☀️' : '🌙';
    }
}

// ================== SCROLL REVEAL ==================
const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.addEventListener('DOMContentLoaded', () => {
    const sections = document.querySelectorAll('section, .card, .tech-item, .timeline-item');
    sections.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s ease-out';
        observer.observe(el);
    });
});

// ================== 3D PARTICLE BACKGROUND ==================
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        const isLight = html.getAttribute('data-theme') === 'light';
        this.size = Math.random() * (isLight ? 3 : 2) + (isLight ? 1.5 : 1);
        this.color = html.getAttribute('data-theme') === 'light' ? 'rgba(255, 122, 0, ' : 'rgba(127, 0, 255, ';
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;
    }

    draw() {
        const isLight = html.getAttribute('data-theme') === 'light';
        const themeColor = isLight ? '255, 122, 0' : '127, 0, 255';
        const opacity = isLight ? Math.random() * 0.4 + 0.5 : Math.random() * 0.5 + 0.2;
        ctx.fillStyle = `rgba(${themeColor}, ${opacity})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function initParticles() {
    particles = [];
    const isLight = html.getAttribute('data-theme') === 'light';
    const count = window.innerWidth < 768 ? (isLight ? 60 : 40) : (isLight ? 120 : 80);
    for (let i = 0; i < count; i++) {
        particles.push(new Particle());
    }
}

function animate() {
    ctx.clearRect(0, 0, width, height);
    
    particles.forEach(p => {
        p.update();
        p.draw();
    });

    // Draw connections
    const isLight = html.getAttribute('data-theme') === 'light';
    const themeColor = isLight ? '255, 122, 0' : '127, 0, 255';
    
    particles.forEach((a, index) => {
        for (let j = index + 1; j < particles.length; j++) {
            const b = particles[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            const threshold = isLight ? 180 : 150;
            if (dist < threshold) {
                ctx.strokeStyle = `rgba(${themeColor}, ${1 - dist / threshold})`;
                ctx.lineWidth = isLight ? 0.8 : 0.5;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
            }
        }
    });

    requestAnimationFrame(animate);
}

window.addEventListener('resize', () => {
    resize();
    initParticles();
});

resize();
initParticles();
animate();

// Mouse interaction
let mouseX = 0;
let mouseY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Parallax effect on particles near mouse
    particles.forEach(p => {
        const dx = mouseX - p.x;
        const dy = mouseY - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 200) {
            const angle = Math.atan2(dy, dx);
            const force = (200 - dist) / 200;
            p.vx -= Math.cos(angle) * force * 0.02;
            p.vy -= Math.sin(angle) * force * 0.02;
        }
    });
});
