// Global Variables
let currentTheme = 'dark';
let roomsData = [];
let currentBooking = {};

// Supabase Configuration
const SUPABASE_URL = 'https://hdyejqgpwxznmlvruxiz.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhkeWVqcWdwd3h6bm1sdnJ1eGl6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDk1NzgxNjEsImV4cCI6MjA2NTE1NDE2MX0.wNF62zRfgRKomM2LVqRfqOLv8RM0Z0EGbYiOStvhlFo';

// Initialize Supabase client
let supabase = null;

// Initialize Supabase when the library is loaded
function initializeSupabase() {
    if (window.supabase) {
        supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        console.log('✅ Supabase client created');
        return true;
    }
    return false;
}

// Check if Supabase is available
function isSupabaseAvailable() {
    const available = window.supabase && supabase;
    console.log('🔍 Supabase availability check:', {
        windowSupabase: !!window.supabase,
        supabaseClient: !!supabase,
        available: available
    });
    return available;
}

// Test Supabase connection
async function testSupabaseConnection() {
    if (!isSupabaseAvailable()) {
        console.error('❌ Cannot test Supabase - client not available');
        return false;
    }
    
    try {
        console.log('🧪 Testing Supabase connection...');
        const { data, error } = await supabase
            .from('bookings')
            .select('count')
            .limit(1);
            
        if (error) {
            console.error('❌ Supabase connection test failed:', error);
            return false;
        }
        
        console.log('✅ Supabase connection test successful');
        return true;
    } catch (error) {
        console.error('❌ Supabase connection test exception:', error);
        return false;
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupParallaxEffect();
    setupGallery();
    
    // Try to initialize Supabase with retries
    let retryCount = 0;
    const maxRetries = 5;
    
    function tryInitializeSupabase() {
        if (initializeSupabase()) {
            console.log('✅ Supabase client initialized successfully');
            testSupabaseConnection();
        } else if (retryCount < maxRetries) {
            retryCount++;
            console.log(`🔄 Retrying Supabase initialization (${retryCount}/${maxRetries})...`);
            setTimeout(tryInitializeSupabase, 1000);
        } else {
            console.warn('⚠️ Supabase client not available after retries - bookings will be saved locally only');
        }
    }
    
    tryInitializeSupabase();
});

function initializeApp() {
    setupDarkMode();
    setupNavigation();
    setupDateInputs();
    loadRoomsData();
    setupEventListeners();
    initializePageSpecificFeatures();
}

// Dark Mode Setup (Default to Dark)
function setupDarkMode() {
    // Always set to dark theme
    currentTheme = 'dark';
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('theme', currentTheme);
}

// Navigation
function setupNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking on a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Date Input Setup
function setupDateInputs() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const checkinInputs = document.querySelectorAll('#checkin, #checkinDate');
    const checkoutInputs = document.querySelectorAll('#checkout, #checkoutDate');
    
    checkinInputs.forEach(input => {
        input.min = today.toISOString().split('T')[0];
        input.value = today.toISOString().split('T')[0];
    });
    
    checkoutInputs.forEach(input => {
        input.min = tomorrow.toISOString().split('T')[0];
        input.value = tomorrow.toISOString().split('T')[0];
    });

    // Update checkout date when checkin changes
    checkinInputs.forEach(checkinInput => {
        checkinInput.addEventListener('change', function() {
            const checkinDate = new Date(this.value);
            const minCheckout = new Date(checkinDate);
            minCheckout.setDate(minCheckout.getDate() + 1);
            
            checkoutInputs.forEach(checkoutInput => {
                checkoutInput.min = minCheckout.toISOString().split('T')[0];
                if (new Date(checkoutInput.value) <= checkinDate) {
                    checkoutInput.value = minCheckout.toISOString().split('T')[0];
                }
            });
            
            updateNights();
        });
    });

    // Update nights when dates change
    checkoutInputs.forEach(checkoutInput => {
        checkoutInput.addEventListener('change', updateNights);
    });
}

function updateNights() {
    const checkinInput = document.querySelector('#checkinDate');
    const checkoutInput = document.querySelector('#checkoutDate');
    const nightsInput = document.querySelector('#nights');
    
    if (checkinInput && checkoutInput && nightsInput) {
        const checkin = new Date(checkinInput.value);
        const checkout = new Date(checkoutInput.value);
        const nights = Math.ceil((checkout - checkin) / (1000 * 60 * 60 * 24));
        
        if (nights > 0) {
            nightsInput.value = nights;
            updateRoomPricing();
        }
    }
}

// Rooms Data
function loadRoomsData() {
    roomsData = [
        {
            id: 1,
            title: "Deluxe Suite",
            description: "Experience luxury and comfort in our spacious deluxe suite with stunning city views.",
            price: 38870, // $299 * 130 KSh
            image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop",
            images: [
                "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop",
                "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&h=300&fit=crop",
                "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=400&h=300&fit=crop",
                "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=400&h=300&fit=crop"
            ],
            type: "suite",
            amenities: ["Free WiFi", "Smart TV", "Air Conditioning", "Coffee Machine", "Rain Shower", "King Size Bed", "Safe", "Room Service"],
            maxGuests: 4,
            rating: 4.9,
            reviews: 127,
            badge: "Popular"
        },
        {
            id: 2,
            title: "Executive Room",
            description: "Modern executive room with premium amenities and comfortable workspace.",
            price: 25870, // $199 * 130 KSh
            image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&h=300&fit=crop",
            images: [
                "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&h=300&fit=crop",
                "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop",
                "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=400&h=300&fit=crop",
                "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=400&h=300&fit=crop"
            ],
            type: "double",
            amenities: ["Free WiFi", "Smart TV", "Air Conditioning", "Coffee Machine", "Work Desk", "Queen Size Bed", "Safe"],
            maxGuests: 2,
            rating: 4.7,
            reviews: 89,
            badge: "Business"
        },
        {
            id: 3,
            title: "Standard Room",
            description: "Comfortable and cozy standard room perfect for short stays.",
            price: 19370, // $149 * 130 KSh
            image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=400&h=300&fit=crop",
            images: [
                "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=400&h=300&fit=crop",
                "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop",
                "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&h=300&fit=crop",
                "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=400&h=300&fit=crop"
            ],
            type: "single",
            amenities: ["Free WiFi", "TV", "Air Conditioning", "Coffee Machine", "Double Bed", "Safe"],
            maxGuests: 2,
            rating: 4.5,
            reviews: 156,
            badge: "Budget"
        },
        {
            id: 4,
            title: "Family Suite",
            description: "Spacious family suite with separate living area and multiple beds.",
            price: 51870, // $399 * 130 KSh
            image: "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=400&h=300&fit=crop",
            images: [
                "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=400&h=300&fit=crop",
                "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop",
                "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&h=300&fit=crop",
                "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=400&h=300&fit=crop"
            ],
            type: "suite",
            amenities: ["Free WiFi", "Smart TV", "Air Conditioning", "Kitchenette", "Two Queen Beds", "Sofa Bed", "Safe", "Balcony"],
            maxGuests: 6,
            rating: 4.8,
            reviews: 73,
            badge: "Family"
        }
    ];
    
    renderRooms();
}

function renderRooms() {
    const roomsGrid = document.getElementById('roomsGrid');
    const similarRoomsGrid = document.getElementById('similarRoomsGrid');
    
    if (roomsGrid) {
        roomsGrid.innerHTML = roomsData.map(room => createRoomCard(room)).join('');
    }
    
    if (similarRoomsGrid) {
        // Show similar rooms (exclude current room if on room details page)
        const currentRoomId = getRoomIdFromUrl();
        const similarRooms = roomsData.filter(room => room.id !== currentRoomId).slice(0, 3);
        similarRoomsGrid.innerHTML = similarRooms.map(room => createRoomCard(room)).join('');
    }
}

function createRoomCard(room) {
    return `
        <div class="room-card fade-in" onclick="viewRoomDetails(${room.id})">
            <div class="room-image">
                <img src="${room.image}" alt="${room.title}" loading="lazy">
                ${room.badge ? `<div class="room-badge">${room.badge}</div>` : ''}
            </div>
            <div class="room-content">
                <h3 class="room-title">${room.title}</h3>
                <p class="room-description">${room.description}</p>
                <div class="room-amenities">
                    ${room.amenities.slice(0, 3).map(amenity => `<span class="amenity-tag">${amenity}</span>`).join('')}
                </div>
                <div class="room-footer">
                    <div class="room-price">
                        <span class="price">KSh ${room.price.toLocaleString()}</span>
                        <span class="price-unit">/night</span>
                    </div>
                    <button class="view-details-btn" onclick="event.stopPropagation(); viewRoomDetails(${room.id})">
                        View Details
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Room Details
function viewRoomDetails(roomId) {
    const room = roomsData.find(r => r.id === roomId);
    if (room) {
        // Store room data for booking
        currentBooking.room = room;
        
        // Navigate to room details page
        window.location.href = `room-details.html?id=${roomId}`;
    }
}

function getRoomIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return parseInt(urlParams.get('id'));
}

function loadRoomDetails() {
    const roomId = getRoomIdFromUrl();
    const room = roomsData.find(r => r.id === roomId);
    
    if (room) {
        // Update page title
        document.title = `${room.title} - SmartLodge`;
        
        // Update room information
        document.getElementById('roomTitle').textContent = room.title;
        document.getElementById('roomPrice').textContent = `KSh ${room.price.toLocaleString()}`;
        document.getElementById('roomDescription').textContent = room.description;
        
        // Update main image
        const mainImage = document.getElementById('mainRoomImage');
        if (mainImage) {
            mainImage.src = room.images[0];
            mainImage.alt = room.title;
        }
        
        // Update thumbnails
        const thumbnails = document.querySelectorAll('.thumbnail');
        thumbnails.forEach((thumb, index) => {
            if (room.images[index]) {
                thumb.src = room.images[index];
                thumb.alt = `${room.title} ${index + 1}`;
            }
        });
        
        // Update amenities
        const amenitiesList = document.getElementById('amenitiesList');
        if (amenitiesList) {
            amenitiesList.innerHTML = room.amenities.map(amenity => `
                <div class="amenity-item">
                    <i class="fas fa-check"></i>
                    <span>${amenity}</span>
                </div>
            `).join('');
        }
        
        // Update pricing
        updateRoomPricing();
        
        // Set initial pricing display (1 night)
        const roomTotalPrice = document.getElementById('roomTotalPrice');
        const totalPrice = document.getElementById('totalPrice');
        if (roomTotalPrice && totalPrice) {
            roomTotalPrice.textContent = `KSh ${room.price.toLocaleString()}`;
            totalPrice.textContent = `KSh ${room.price.toLocaleString()}`;
        }
        
        // Store current room for booking
        currentBooking.room = room;
    }
}

function changeMainImage(imageSrc) {
    const mainImage = document.getElementById('mainRoomImage');
    if (mainImage) {
        mainImage.src = imageSrc;
        
        // Update active thumbnail
        document.querySelectorAll('.thumbnail').forEach(thumb => {
            thumb.classList.remove('active');
        });
        event.target.classList.add('active');
    }
}

function updateRoomPricing() {
    const room = currentBooking.room;
    const nightsInput = document.getElementById('nights');
    const roomTotalPrice = document.getElementById('roomTotalPrice');
    const totalPrice = document.getElementById('totalPrice');
    
    if (room && nightsInput && roomTotalPrice && totalPrice) {
        const nights = parseInt(nightsInput.value) || 1;
        const roomTotal = room.price * nights;
        
        roomTotalPrice.textContent = `KSh ${roomTotal.toLocaleString()}`;
        totalPrice.textContent = `KSh ${roomTotal.toLocaleString()}`;
    }
}

// Search and Filter
function searchRooms() {
    const checkin = document.getElementById('checkin')?.value;
    const checkout = document.getElementById('checkout')?.value;
    const guests = document.getElementById('guests')?.value;
    
    if (checkin && checkout && guests) {
        // Store search criteria
        currentBooking.checkin = checkin;
        currentBooking.checkout = checkout;
        currentBooking.guests = guests;
        
        // Navigate to rooms section
        document.getElementById('rooms').scrollIntoView({ behavior: 'smooth' });
        
        // Filter rooms based on criteria
        filterRooms();
    } else {
        alert('Please fill in all search fields');
    }
}

function filterRooms() {
    const guests = parseInt(currentBooking.guests);
    const filteredRooms = roomsData.filter(room => room.maxGuests >= guests);
    
    const roomsGrid = document.getElementById('roomsGrid');
    if (roomsGrid) {
        roomsGrid.innerHTML = filteredRooms.map(room => createRoomCard(room)).join('');
    }
}

// Booking Form
function setupBookingForm() {
    const bookingForm = document.getElementById('roomBookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', handleRoomBooking);
    }
    
    const guestForm = document.getElementById('guestForm');
    if (guestForm) {
        guestForm.addEventListener('submit', handleGuestBooking);
    }
}

function handleRoomBooking(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const bookingData = {
        room: currentBooking.room,
        checkin: document.getElementById('checkinDate').value,
        checkout: document.getElementById('checkoutDate').value,
        guests: document.getElementById('guests').value,
        nights: document.getElementById('nights').value
    };
    
    // Store booking data
    currentBooking = { ...currentBooking, ...bookingData };
    
    // Navigate to booking page
    window.location.href = 'booking.html';
}

async function handleGuestBooking(e) {
    console.log('🎯 Booking form submitted!');
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const guestData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        specialRequests: document.getElementById('specialRequests').value
    };
    
    console.log('📋 Form data collected:', guestData);
    
    // Store guest data
    currentBooking = { ...currentBooking, ...guestData };
    console.log('💾 Updated current booking:', currentBooking);
    
    // Show booking confirmation
    showBookingConfirmation();
    
    try {
        console.log('🔄 Attempting to submit to Supabase...');
        // Send data to Supabase
        await submitBookingToSupabase(guestData);
        
        // Show success message
        showBookingSuccess();
        
        // Navigate to confirmation page after successful submission
        setTimeout(() => {
            console.log('✅ Navigating to confirmation page...');
            window.location.href = 'confirmation.html';
        }, 2000);
    } catch (error) {
        console.error('❌ Error submitting booking:', error);
        
        // Show error message but still allow navigation
        showBookingError();
        
        // Still navigate to confirmation page even if Supabase fails
        setTimeout(() => {
            console.log('⚠️ Navigating to confirmation page despite error...');
            window.location.href = 'confirmation.html';
        }, 2000);
    }
}

async function submitBookingToSupabase(guestData) {
    console.log('🚀 Starting booking submission...');
    console.log('Guest data:', guestData);
    console.log('Current booking:', currentBooking);
    
    if (!isSupabaseAvailable()) {
        console.error('❌ Supabase client not available');
        throw new Error('Supabase client not available');
    }

    console.log('✅ Supabase client is available');

    // Prepare booking data for Supabase
    const bookingData = {
        first_name: guestData.firstName,
        last_name: guestData.lastName,
        email_address: guestData.email,
        phone_number: guestData.phone,
        special_requests: guestData.specialRequests || null,
        room_type: currentBooking.room?.title || null,
        checkin_date: currentBooking.checkin || null,
        checkout_date: currentBooking.checkout || null,
        guests: parseInt(currentBooking.guests) || null,
        nights: parseInt(currentBooking.nights) || null,
        total_amount: currentBooking.room ? 
            (currentBooking.room.price * (parseInt(currentBooking.nights) || 1)) : null
    };

    console.log('📝 Booking data to submit:', bookingData);

    try {
        // Insert booking into Supabase
        console.log('🔄 Inserting into Supabase...');
        const { data, error } = await supabase
            .from('bookings')
            .insert([bookingData])
            .select();

        if (error) {
            console.error('❌ Supabase error:', error);
            console.error('Error details:', {
                message: error.message,
                details: error.details,
                hint: error.hint,
                code: error.code
            });
            throw error;
        }

        console.log('✅ Booking submitted successfully:', data);
        return data;
    } catch (error) {
        console.error('❌ Exception during Supabase insert:', error);
        throw error;
    }
}

function showBookingConfirmation() {
    const submitBtn = document.querySelector('.confirm-booking-btn');
    if (submitBtn) {
        submitBtn.innerHTML = '<span class="spinner"></span> Confirming Booking...';
        submitBtn.disabled = true;
    }
}

function showBookingSuccess() {
    const submitBtn = document.querySelector('.confirm-booking-btn');
    if (submitBtn) {
        submitBtn.innerHTML = '<i class="fas fa-check"></i> Booking Confirmed!';
        submitBtn.style.background = 'var(--success-color)';
    }
}

function showBookingError() {
    const submitBtn = document.querySelector('.confirm-booking-btn');
    if (submitBtn) {
        submitBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Booking Saved Locally';
        submitBtn.style.background = 'var(--warning-color)';
    }
}


// Generate unique confirmation number
function generateConfirmationNumber() {
    const year = new Date().getFullYear();
    const randomNum = Math.floor(Math.random() * 900000) + 100000; // 6-digit random number
    return `LS-${year}-${randomNum}`;
}

// Confirmation Page
function loadConfirmationDetails() {
    const room = currentBooking.room;
    if (room) {
        // Generate and display unique confirmation number
        const confirmationNumber = generateConfirmationNumber();
        document.getElementById('confirmationNumber').textContent = confirmationNumber;
        
        // Store confirmation number for reference
        localStorage.setItem('confirmationNumber', confirmationNumber);
        
        // Update room information
        document.getElementById('roomType').textContent = room.title;
        document.getElementById('checkinDate').textContent = formatDate(currentBooking.checkin);
        document.getElementById('checkoutDate').textContent = formatDate(currentBooking.checkout);
        document.getElementById('guestCount').textContent = `${currentBooking.guests} Adults`;
        document.getElementById('nightCount').textContent = `${currentBooking.nights} Nights`;
        
        // Update payment information
        const roomTotal = room.price * currentBooking.nights;
        document.getElementById('totalAmount').textContent = `KSh ${roomTotal.toLocaleString()}`;
    }
}

// Contact Form
function setupContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }
}

// Newsletter Form
function setupNewsletterForm() {
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('newsletterEmail').value;
            
            // Simulate newsletter subscription
            const submitBtn = newsletterForm.querySelector('.newsletter-btn');
            const originalText = submitBtn.innerHTML;
            
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Subscribing...';
            submitBtn.disabled = true;
            
            setTimeout(() => {
                alert(`Thank you for subscribing! We've sent a confirmation email to ${email}.`);
                newsletterForm.reset();
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }, 2000);
        });
    }
}

function handleContactForm(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const contactData = {
        name: document.getElementById('contactName').value,
        email: document.getElementById('contactEmail').value,
        message: document.getElementById('contactMessage').value
    };
    
    // Simulate form submission
    const submitBtn = e.target.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        alert('Thank you for your message! We will get back to you soon.');
        e.target.reset();
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }, 1500);
}


// Utility Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function sendEmailConfirmation() {
    alert('Confirmation email has been sent to your email address!');
}

// Event Listeners Setup
function setupEventListeners() {
    // Additional event listeners can be added here if needed
}

// Page Specific Initialization
function initializePageSpecificFeatures() {
    const currentPage = window.location.pathname.split('/').pop();
    
    switch (currentPage) {
        case 'room-details.html':
            loadRoomDetails();
            setupBookingForm();
            break;
        case 'booking.html':
            setupBookingForm();
            break;
        case 'confirmation.html':
            loadConfirmationDetails();
            break;
        case 'index.html':
        case '':
            setupContactForm();
            setupNewsletterForm();
            break;
    }
}

// Parallax Effect
function setupParallaxEffect() {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;
        
        if (hero) {
            hero.style.transform = `translateY(${rate}px)`;
        }
    });
}

// Scroll animations
function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    document.querySelectorAll('.room-card, .service-card, .testimonial-card').forEach(el => {
        observer.observe(el);
    });
}

// Gallery functionality
let galleryImages = [];
let currentImageIndex = 0;

function setupGallery() {
    // Collect all gallery images
    const galleryItems = document.querySelectorAll('.gallery-item img');
    galleryImages = Array.from(galleryItems).map(img => ({
        src: img.src,
        alt: img.alt,
        title: img.closest('.gallery-item').querySelector('.gallery-overlay h3')?.textContent || '',
        description: img.closest('.gallery-item').querySelector('.gallery-overlay p')?.textContent || ''
    }));

    // Add click event listeners to gallery items
    galleryItems.forEach((img, index) => {
        img.addEventListener('click', () => openGalleryModal(index));
    });

    // Setup modal thumbnails
    setupModalThumbnails();
}

function setupModalThumbnails() {
    const modalThumbnails = document.querySelector('.modal-thumbnails');
    if (modalThumbnails) {
        modalThumbnails.innerHTML = galleryImages.map((img, index) => 
            `<img class="modal-thumbnail" src="${img.src}" alt="${img.alt}" onclick="changeModalImage(${index - currentImageIndex})">`
        ).join('');
    }
}

function openGalleryModal(index = 0) {
    currentImageIndex = index;
    const modal = document.getElementById('galleryModal');
    const modalImage = document.getElementById('modalImage');
    
    if (modal && modalImage && galleryImages[index]) {
        modalImage.src = galleryImages[index].src;
        modalImage.alt = galleryImages[index].alt;
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        
        // Update thumbnails
        updateModalThumbnails();
    }
}

function closeGalleryModal() {
    const modal = document.getElementById('galleryModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

function changeModalImage(direction) {
    if (typeof direction === 'number' && direction !== 0) {
        // Direct index change
        currentImageIndex = direction;
    } else {
        // Navigation change
        currentImageIndex += direction;
    }
    
    // Handle bounds
    if (currentImageIndex >= galleryImages.length) {
        currentImageIndex = 0;
    } else if (currentImageIndex < 0) {
        currentImageIndex = galleryImages.length - 1;
    }
    
    const modalImage = document.getElementById('modalImage');
    if (modalImage && galleryImages[currentImageIndex]) {
        modalImage.src = galleryImages[currentImageIndex].src;
        modalImage.alt = galleryImages[currentImageIndex].alt;
        updateModalThumbnails();
    }
}

function updateModalThumbnails() {
    const thumbnails = document.querySelectorAll('.modal-thumbnail');
    thumbnails.forEach((thumb, index) => {
        thumb.classList.toggle('active', index === currentImageIndex);
    });
}

// Close modal when clicking outside
document.addEventListener('click', function(e) {
    const modal = document.getElementById('galleryModal');
    if (e.target === modal) {
        closeGalleryModal();
    }
});

// Keyboard navigation
document.addEventListener('keydown', function(e) {
    const modal = document.getElementById('galleryModal');
    if (modal && modal.style.display === 'block') {
        if (e.key === 'Escape') {
            closeGalleryModal();
        } else if (e.key === 'ArrowLeft') {
            changeModalImage(-1);
        } else if (e.key === 'ArrowRight') {
            changeModalImage(1);
        }
    }
});

// Scroll indicator functionality
function setupScrollIndicator() {
    const scrollIndicator = document.querySelector('.scroll-indicator');
    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', () => {
            document.getElementById('rooms').scrollIntoView({ 
                behavior: 'smooth' 
            });
        });
    }
}

// Initialize scroll animations when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    setupScrollAnimations();
    setupScrollIndicator();
});

// Error handling
window.addEventListener('error', function(e) {
    console.error('An error occurred:', e.error);
});

// Service Worker registration (for PWA features)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('ServiceWorker registration successful');
            })
            .catch(function(err) {
                console.log('ServiceWorker registration failed');
            });
    });
}
