// Movies array - starts empty until user loads their list
let movies = [];

// Wheel colors
const colors = [
    "#e74c3c", "#3498db", "#2ecc71", "#f39c12",
    "#9b59b6", "#1abc9c", "#e67e22", "#34495e"
];

// Wheel properties
let currentRotation = 0;
let isSpinning = false;
let spinSpeed = 0;

const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const spinButton = document.getElementById('spinButton');
const loadButton = document.getElementById('loadButton');
const loadManualButton = document.getElementById('loadManualButton');
const usernameInput = document.getElementById('usernameInput');
const manualInput = document.getElementById('manualInput');
const resultModal = document.getElementById('resultModal');
const movieTitle = document.getElementById('movieTitle');
const closeButton = document.getElementById('closeButton');
const spinAgainButton = document.getElementById('spinAgainButton');
const movieListContainer = document.getElementById('movieList');

// Set canvas size based on screen size
function setCanvasSize() {
    if (window.innerWidth <= 400) {
        canvas.width = 250;
        canvas.height = 250;
    } else if (window.innerWidth <= 768) {
        canvas.width = 300;
        canvas.height = 300;
    } else {
        canvas.width = 450;
        canvas.height = 450;
    }
}

setCanvasSize();

// Redraw on window resize
window.addEventListener('resize', () => {
    setCanvasSize();
    drawWheel();
});

// Populate movie list
function populateMovieList() {
    movieListContainer.innerHTML = '';
    movies.forEach((movie, index) => {
        const movieItem = document.createElement('div');
        movieItem.className = 'movie-item';
        movieItem.innerHTML = `
            <div class="movie-item-title">${movie.title}</div>
        `;
        movieListContainer.appendChild(movieItem);
    });
}

// Draw the wheel
function drawWheel() {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    // Adjust radius based on canvas size
    const radius = canvas.width / 2 - 35;
    const numSegments = movies.length;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // If no movies, draw empty wheel with message
    if (numSegments === 0) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.fillStyle = '#1a1a2e';
        ctx.fill();
        ctx.strokeStyle = '#e63946';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Draw message
        ctx.fillStyle = '#4ecdc4';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Load a list', centerX, centerY - 10);
        ctx.fillStyle = '#fff';
        ctx.font = '14px Arial';
        ctx.fillText('to get started!', centerX, centerY + 15);
        return;
    }

    const anglePerSegment = (2 * Math.PI) / numSegments;

    // Draw segments - one per movie
    for (let i = 0; i < numSegments; i++) {
        const startAngle = currentRotation + i * anglePerSegment;
        const endAngle = startAngle + anglePerSegment;

        // Draw segment
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = colors[i % colors.length];
        ctx.fill();
        ctx.strokeStyle = '#0a0a0a';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Only draw text if slices are big enough (more than ~3 degrees)
        if (numSegments <= 120 && anglePerSegment > 0.05) {
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(startAngle + anglePerSegment / 2);
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff';

            // Adjust font size based on number of segments
            let fontSize = 14;
            if (numSegments > 50) fontSize = 10;
            if (numSegments > 80) fontSize = 8;

            ctx.font = `bold ${fontSize}px Arial`;

            const movieText = movies[i].title.length > 15 ? movies[i].title.substring(0, 12) + '...' : movies[i].title;
            ctx.fillText(movieText, radius * 0.7, 5);
            ctx.restore();
        }
    }

    // Draw center circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, 40, 0, 2 * Math.PI);
    ctx.fillStyle = '#0a0a0a';
    ctx.fill();
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 3;
    ctx.stroke();
}

// Animate spinning
function animateSpin() {
    if (spinSpeed > 0.005) {
        currentRotation += spinSpeed;
        spinSpeed *= 0.97; // Slower deceleration for ~10 seconds
        drawWheel();
        requestAnimationFrame(animateSpin);
    } else {
        isSpinning = false;
        spinButton.disabled = false;
        spinButton.style.opacity = '1';
        showResult();
    }
}

// Confetti animation
function createConfetti() {
    const confettiCount = 150;
    const confettiColors = ['#e63946', '#4ecdc4', '#80ed99', '#457b9d', '#ffd93d', '#ff6b6b'];
    const confettiElements = [];

    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'fixed';
        confetti.style.width = '10px';
        confetti.style.height = '10px';
        confetti.style.backgroundColor = confettiColors[Math.floor(Math.random() * confettiColors.length)];
        confetti.style.left = Math.random() * window.innerWidth + 'px';
        confetti.style.top = '-10px';
        confetti.style.opacity = '1';
        confetti.style.pointerEvents = 'none';
        confetti.style.zIndex = '9999';
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';

        document.body.appendChild(confetti);
        confettiElements.push(confetti);

        // Animate confetti
        const duration = Math.random() * 3000 + 2000;
        const xMovement = (Math.random() - 0.5) * 200;
        const rotation = Math.random() * 720 - 360;

        confetti.animate([
            {
                transform: 'translateY(0px) translateX(0px) rotate(0deg)',
                opacity: 1
            },
            {
                transform: `translateY(${window.innerHeight + 20}px) translateX(${xMovement}px) rotate(${rotation}deg)`,
                opacity: 0
            }
        ], {
            duration: duration,
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        });

        // Remove confetti after animation
        setTimeout(() => {
            confetti.remove();
        }, duration);
    }
}

// Show result
function showResult() {
    const anglePerSegment = (2 * Math.PI) / movies.length;

    // Pointer is at top (270 degrees or 3*PI/2 in standard math coordinates)
    // We need to find which segment is at the top
    const pointerAngle = (3 * Math.PI / 2);

    // Normalize current rotation to 0-2PI range
    const normalizedRotation = ((currentRotation % (2 * Math.PI)) + (2 * Math.PI)) % (2 * Math.PI);

    // Calculate which segment is under the pointer
    // Subtract pointer angle and normalize
    const adjustedAngle = ((pointerAngle - normalizedRotation) % (2 * Math.PI) + (2 * Math.PI)) % (2 * Math.PI);

    // Find the index
    let selectedIndex = Math.floor(adjustedAngle / anglePerSegment) % movies.length;

    const selectedMovie = movies[selectedIndex];

    // Trigger confetti!
    createConfetti();

    // Show modal with movie details (slight delay for effect)
    setTimeout(() => {
        movieTitle.textContent = selectedMovie.title;
        resultModal.classList.add('show');
    }, 200);
}

// Spin wheel
function spinWheel() {
    if (!isSpinning && movies.length > 0) {
        isSpinning = true;
        spinButton.disabled = true;
        spinButton.style.opacity = '0.6';
        resultModal.classList.remove('show');

        // Initial spin speed adjusted for ~10 second spin
        spinSpeed = Math.random() * 0.3 + 0.8;
        animateSpin();
    }
}

// Close modal
function closeModal() {
    resultModal.classList.remove('show');
}

// Detect if input is URL or username
function isLetterboxdUrl(input) {
    return input.includes('letterboxd.com/');
}

// Extract username from URL if needed
function extractUsername(input) {
    if (isLetterboxdUrl(input)) {
        const match = input.match(/letterboxd\.com\/([^\/]+)/);
        return match ? match[1] : null;
    }
    return input;
}

// Fetch a single page from Letterboxd
async function fetchLetterboxdPage(url) {
    try {
        // Try corsproxy.io
        const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
        console.log('Fetching via proxy:', proxyUrl);

        const response = await fetch(proxyUrl);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const html = await response.text();

        if (!html || html.length < 100) {
            throw new Error('No content received from proxy');
        }

        return html;
    } catch (error) {
        console.error('Fetch error:', error);
        throw new Error(`Failed to load page: ${error.message}`);
    }
}

// Parse movies from HTML
function parseMoviesFromHtml(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    console.log('Parsing HTML, length:', html.length);

    // Try multiple selectors
    let movieElements = doc.querySelectorAll('.poster');
    console.log('Found .poster elements:', movieElements.length);

    if (movieElements.length === 0) {
        movieElements = doc.querySelectorAll('li.poster-container');
        console.log('Found .poster-container elements:', movieElements.length);
    }

    if (movieElements.length === 0) {
        movieElements = doc.querySelectorAll('[data-film-slug]');
        console.log('Found [data-film-slug] elements:', movieElements.length);
    }

    const movies = [];

    movieElements.forEach((element) => {
        // Try different ways to get movie info
        const img = element.querySelector('img');
        const filmName = img?.getAttribute('alt');

        if (filmName) {
            movies.push({
                title: filmName.replace(/\s*\(\d{4}\)/, '')
            });
        }
    });

    console.log('Total movies parsed:', movies.length);
    return movies;
}

// Fetch director for a single movie
async function fetchDirectorForMovie(slug) {
    try {
        const movieUrl = `https://letterboxd.com/film/${slug}/`;
        const html = await fetchLetterboxdPage(movieUrl);

        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');

        // Try multiple selectors to find director
        let director = 'Unknown';

        // Method 1: Look for director in meta tags
        const directorMeta = doc.querySelector('meta[name="twitter:data1"]');
        if (directorMeta) {
            director = directorMeta.getAttribute('content');
        }

        // Method 2: Look for director link
        if (director === 'Unknown') {
            const directorLink = doc.querySelector('.directorlist a');
            if (directorLink) {
                director = directorLink.textContent.trim();
            }
        }

        // Method 3: Look in the text content
        if (director === 'Unknown') {
            const textContent = doc.body.textContent;
            const directedByMatch = textContent.match(/Directed by\s+([^\n]+)/i);
            if (directedByMatch) {
                director = directedByMatch[1].trim();
            }
        }

        return director;
    } catch (error) {
        console.error(`Failed to fetch director for ${slug}:`, error);
        return 'Unknown';
    }
}

// Fetch directors for all movies
async function fetchAllDirectors(movies) {
    const statusMessage = document.getElementById('statusMessage');

    for (let i = 0; i < movies.length; i++) {
        statusMessage.textContent = `Loading directors... (${i + 1}/${movies.length})`;

        const director = await fetchDirectorForMovie(movies[i].slug);
        movies[i].director = director;

        // Update UI progressively
        populateMovieList();

        // Small delay to avoid overwhelming the proxy
        await new Promise(resolve => setTimeout(resolve, 100));
    }

    statusMessage.textContent = `✓ Loaded ${movies.length} movies with directors!`;
    statusMessage.style.color = '#4ecdc4';
}

// Check if there's a next page
function hasNextPage(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const nextLink = doc.querySelector('.paginate-next, .next');
    return nextLink !== null;
}

// Fetch movies from Letterboxd (all pages)
async function fetchLetterboxdMovies(input) {
    const statusMessage = document.getElementById('statusMessage');

    try {
        let baseUrl;

        if (isLetterboxdUrl(input)) {
            // It's a list URL - ensure it has trailing slash
            baseUrl = input.endsWith('/') ? input.slice(0, -1) : input;
            statusMessage.textContent = 'Loading list...';
        } else {
            // It's a username - fetch watchlist (no trailing slash for base URL)
            baseUrl = `https://letterboxd.com/${input}/watchlist`;
            statusMessage.textContent = `Loading ${input}'s watchlist...`;
        }

        const fetchedMovies = [];
        let currentPage = 1;
        let hasMore = true;

        // Fetch all pages
        while (hasMore) {
            const pageUrl = currentPage === 1 ? baseUrl : `${baseUrl}/page/${currentPage}`;
            statusMessage.textContent = `Loading page ${currentPage}...`;

            console.log('Fetching URL:', pageUrl);

            const html = await fetchLetterboxdPage(pageUrl);
            const pageMovies = parseMoviesFromHtml(html);

            console.log(`Found ${pageMovies.length} movies on page ${currentPage}`);

            if (pageMovies.length === 0) {
                hasMore = false;
            } else {
                fetchedMovies.push(...pageMovies);
                hasMore = hasNextPage(html);
                currentPage++;

                // Safety limit to prevent infinite loops
                if (currentPage > 50) {
                    console.log('Reached page limit');
                    hasMore = false;
                }
            }
        }

        if (fetchedMovies.length > 0) {
            movies = fetchedMovies;
            populateMovieList();
            drawWheel();
            statusMessage.textContent = `✓ Loaded ${fetchedMovies.length} movies!`;
            statusMessage.style.color = '#4ecdc4';
        } else {
            throw new Error('No movies found. Check that the username/list is public and has movies.');
        }

    } catch (error) {
        console.error('Error fetching Letterboxd data:', error);
        statusMessage.textContent = `✗ Error: ${error.message}`;
        statusMessage.style.color = '#e63946';
    }
}

// Load manual movie list
function loadManualList() {
    const statusMessage = document.getElementById('statusMessage');
    const input = manualInput.value.trim();

    if (!input) {
        statusMessage.textContent = '✗ Please enter at least one movie!';
        statusMessage.style.color = '#e63946';
        return;
    }

    // Split by newlines and filter out empty lines
    const movieTitles = input
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);

    if (movieTitles.length === 0) {
        statusMessage.textContent = '✗ Please enter at least one movie!';
        statusMessage.style.color = '#e63946';
        return;
    }

    // Convert to movie objects
    movies = movieTitles.map(title => ({ title: title }));

    // Update UI
    populateMovieList();
    drawWheel();

    statusMessage.textContent = `✓ Loaded ${movies.length} movies!`;
    statusMessage.style.color = '#4ecdc4';
}

// Load Letterboxd watchlist
function loadWatchlist() {
    const input = usernameInput.value.trim();
    if (input) {
        fetchLetterboxdMovies(input);
    } else {
        const statusMessage = document.getElementById('statusMessage');
        statusMessage.textContent = '✗ Please enter a username or URL!';
        statusMessage.style.color = '#e74c3c';
    }
}

// Event listeners
spinButton.addEventListener('click', spinWheel);
loadButton.addEventListener('click', loadWatchlist);
loadManualButton.addEventListener('click', loadManualList);
closeButton.addEventListener('click', closeModal);
spinAgainButton.addEventListener('click', () => {
    closeModal();
    spinWheel();
});

// Close modal when clicking outside of it
resultModal.addEventListener('click', (e) => {
    if (e.target === resultModal) {
        closeModal();
    }
});

// Initial draw - wheel will be empty until user loads a list
drawWheel();
