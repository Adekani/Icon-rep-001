/**
 * ICON AUTOMOTIVE - REFINED ENGINE
 */

document.addEventListener('DOMContentLoaded', () => {
    // Shared functionality
    initScrollEffects();
    
    // Page specific triggers
    if (document.getElementById('catalog-grid')) loadCatalog();
    if (document.getElementById('car-detail-content')) loadCarDetails();
});

function initScrollEffects() {
    // Parallax and Reveal Effects if GSAP is loaded
    if (window.gsap && window.ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
        
        gsap.to(".parallax-img", {
            yPercent: 30,
            ease: "none",
            scrollTrigger: {
                trigger: ".parallax-img",
                scrub: true
            }
        });
    }
}

async function fetchCars() {
    const res = await fetch('cars.json');
    const data = await res.json();
    return data.cars;
}

// Catalog Filter & Render
async function loadCatalog() {
    const cars = await fetchCars();
    const grid = document.getElementById('catalog-grid');
    const filters = {
        usage: document.getElementById('filter-usage'),
        loc: document.getElementById('filter-location'),
        price: document.getElementById('filter-price')
    };

    const render = (items) => {
        grid.innerHTML = items.map(car => `
            <div class="car-card">
                <a href="car.html?id=${car.id}">
                    <div class="aspect-[16/10] overflow-hidden relative">
                        <img src="${car.images[0]}" class="w-full h-full object-cover">
                        <div class="absolute top-4 left-4 bg-red-600 px-3 py-1 text-[9px] font-bold uppercase tracking-widest">${car.usageState}</div>
                    </div>
                    <div class="p-8">
                        <p class="text-zinc-600 text-[10px] uppercase tracking-widest mb-1">${car.brand}</p>
                        <h3 class="text-2xl font-orenburg mb-6">${car.model}</h3>
                        <div class="flex justify-between items-center border-t border-white/5 pt-6">
                            <span class="text-zinc-500 text-xs">${car.year} | ${car.location}</span>
                            <span class="text-red-600 font-bold">₦${car.price.toLocaleString()}</span>
                        </div>
                    </div>
                </a>
            </div>
        `).join('');
    };

    render(cars);

    const applyFilters = () => {
        const filtered = cars.filter(car => {
            const usage = !filters.usage.value || car.usageState === filters.usage.value;
            const loc = !filters.loc.value || car.location === filters.loc.value;
            let price = true;
            if (filters.price.value) {
                const [min, max] = filters.price.value.split('-').map(Number);
                price = max ? (car.price >= min && car.price <= max) : (car.price >= min);
            }
            return usage && loc && price;
        });
        render(filtered);
    };

    Object.values(filters).forEach(f => f.addEventListener('change', applyFilters));
}

// Detailed Car Loader
async function loadCarDetails() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const cars = await fetchCars();
    const car = cars.find(c => c.id === id);

    if (!car) return;

    document.title = `${car.brand} ${car.model} | Icon Automotive`;
    document.getElementById('car-title').innerText = `${car.brand} ${car.model}`;
    document.getElementById('car-price').innerText = `₦${car.price.toLocaleString()}`;
    document.getElementById('car-usage').innerText = car.usageState;
    document.getElementById('car-year').innerText = car.year;
    document.getElementById('car-location').innerText = car.location;
    document.getElementById('car-bio').innerText = car.bio;

    if (car.faceliftYear) {
        document.getElementById('facelift-box').classList.remove('hidden');
        document.getElementById('car-facelift-year').innerText = car.faceliftYear;
    }

    const swiperWrapper = document.getElementById('car-slider-wrapper');
    swiperWrapper.innerHTML = car.images.map(img => `
        <div class="swiper-slide">
            <img src="${img}" class="w-full h-full object-cover">
        </div>
    `).join('');

    new Swiper('.swiper', {
        pagination: { el: '.swiper-pagination', clickable: true },
        autoplay: { delay: 5000 },
        effect: 'fade',
        fadeEffect: { crossFade: true }
    });

    const msg = `Good day Icon Automotive, I am interested in the ${car.brand} ${car.model} (${car.year}).\nID: ${car.id}${car.faceliftYear ? `\nFacelift: ${car.faceliftYear}` : ''}`;
    document.getElementById('car-whatsapp-btn').href = `https://wa.me/2347085060716?text=${encodeURIComponent(msg)}`;
}

function contactService(type) {
    let msg = "Good day Icon Automotive, ";
    if (type === 'buy') msg += "I am interested in having you help me through a vehicle purchase.";
    if (type === 'sell') msg += "I am interested in having my car sold.";
    if (type === 'fleet') msg += "I am interested in company car purchases and fleet management.";
    window.open(`https://wa.me/2347085060716?text=${encodeURIComponent(msg)}`, '_blank');
}