// client/script.js

document.addEventListener('DOMContentLoaded', () => {
    // -----------------------------------------------------------
    // 1. Setup & Initialization (Cloud Ready)
    // -----------------------------------------------------------
    
    // Connects to the host that served the page (Public URL)
    const socket = io(); 
    
    // Get critical DOM elements
    const searchButton = document.getElementById('search-button');
    const listingsContainer = document.getElementById('listings-container');
    const statusMessageElement = document.getElementById('real-time-status-message');

    // Initial fetch of properties when the page loads
    fetchProperties({}); 

    // Event listeners
    if (searchButton) {
        searchButton.addEventListener('click', handleSearch);
    }
    
    // Navigation active link logic
    const navLinks = document.querySelectorAll('.nav-links li a');
    const currentPath = window.location.pathname.split("/").pop();
    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPath || (currentPath === '' && link.getAttribute('href') === 'index.html')) {
            link.classList.add('active');
        }
    });

    // Function to format price into Indian Rupees (₹)
    const rupeeFormatter = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    });
    
    // -----------------------------------------------------------
    // 2. Event Handlers and Core Search Logic
    // -----------------------------------------------------------

    function handleSearch() {
        const location = document.getElementById('search-location').value;
        const priceRange = document.getElementById('search-price').value;
        const bedrooms = document.getElementById('search-beds').value;
        
        const [minPrice, maxPrice] = priceRange.split('-').map(p => parseInt(p));

        const filters = {};
        if (location) filters.city = location;
        if (minPrice && !isNaN(minPrice)) filters.minPrice = minPrice;
        if (maxPrice && !isNaN(maxPrice)) filters.maxPrice = maxPrice;
        if (bedrooms) filters.bedrooms = bedrooms;
        
        fetchProperties(filters);
    }

    async function fetchProperties(filters) {
        // 🌟 CLOUD READY URL CONSTRUCTION 🌟
        const url = new URL('/api/properties', window.location.origin); 
        
        // Append filters to the URL query string
        Object.keys(filters).forEach(key => url.searchParams.append(key, filters[key]));

        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error("Failed to fetch properties from API");
            
            const properties = await response.json();
            renderProperties(properties);
            
        } catch (error) {
            console.error("Error fetching properties:", error);
            if (listingsContainer) {
                 listingsContainer.innerHTML = '<p class="text-center" style="grid-column: 1 / -1; color: red;">Error loading properties. Check your cloud service deployment status.</p>';
            }
        }
    }

    // -----------------------------------------------------------
    // 3. Rendering Functions (Includes Local Image Path and Rupee Formatting)
    // -----------------------------------------------------------

    function renderProperties(properties) {
        if (!listingsContainer) return;

        listingsContainer.innerHTML = ''; // Clear old results

        if (properties.length === 0) {
            listingsContainer.innerHTML = '<p class="text-center" style="grid-column: 1 / -1; padding: 40px 0;">No properties found matching your criteria. Try widening your search!</p>';
            return;
        }

        properties.forEach(property => {
            const statusClass = property.status === 'Under Contract' ? 'under-contract' : 
                                property.status === 'Price Reduced' ? 'price-reduced' : '';
            
            const formattedPrice = rupeeFormatter.format(property.price);
            
            const cardHTML = `
                <div class="card" data-property-id="${property.id}">
                    <img src="images/property-${property.id}.jpg" alt="${property.address}">
                    <div class="card-content">
                        <h3>${property.address}</h3>
                        <p>${property.bedrooms} Bed, ${property.bathrooms} Bath | <strong>${formattedPrice}</strong></p>
                        <p><strong>Location:</strong> ${property.city}</p>
                        <p class="card-status ${statusClass}">Status: ${property.status}</p>
                    </div>
                </div>
            `;
            listingsContainer.insertAdjacentHTML('beforeend', cardHTML);
        });
    }
    
    // Function to handle real-time updates (called by Socket.IO events)
    function updateCardContent(propertyId, data) {
        const card = document.querySelector(`.card[data-property-id="${propertyId}"]`);
        if (card) {
            const formattedPrice = rupeeFormatter.format(data.price);
            
            const priceElement = card.querySelector('.card-content p:nth-child(2)');
            const statusElement = card.querySelector('.card-status');
            
            if (priceElement) {
                 priceElement.innerHTML = `${data.bedrooms} Bed, ${data.bathrooms} Bath | <strong>${formattedPrice}</strong>`;
            }
            if (statusElement) {
                statusElement.textContent = `Status: ${data.status}`;
                statusElement.classList.toggle('under-contract', data.status === 'Under Contract');
                statusElement.classList.toggle('price-reduced', data.status === 'Price Reduced');
            }
            // Temporarily highlight the card to show it was updated live
            card.style.border = '2px solid var(--accent-color)';
            setTimeout(() => { card.style.border = 'none'; }, 5000);
        }
    }

    // -----------------------------------------------------------
    // 4. Socket.IO Real-Time Handlers
    // -----------------------------------------------------------

    socket.on('priceUpdate', (property) => {
        const formattedPrice = rupeeFormatter.format(property.price);
        // Update the scrolling banner
        if (statusMessageElement) {
            statusMessageElement.textContent = `⚡ PRICE DROP! ${property.address} in ${property.city} is now ${formattedPrice}!`;
        }
        // Update the card on the screen
        updateCardContent(property.id, property);
    });

    socket.on('underContract', (property) => {
        // Update the scrolling banner
        if (statusMessageElement) {
            statusMessageElement.textContent = `⚠️ STATUS CHANGE! ${property.address} in ${property.city} is now Under Contract!`;
        }
        updateCardContent(property.id, property);
    });
    
    // -----------------------------------------------------------
    // 5. Existing Real-Time Status Simulation (for the scrolling banner)
    // -----------------------------------------------------------
    if (statusMessageElement) {
        let updates = [
            "1,245 properties updated in the last 5 minutes across your favorite locations!",
            "New luxury listing just added in Delhi – check it out now!",
            "Price reduction alert: Modern Bangalore flat now 5 Lakhs less!",
            "Live agent chat available to help with your search. Connect instantly!",
            "Studio apartment near university just became available - act fast!"
        ];
        let index = 0;

        function updateStatusSimulation() {
            statusMessageElement.textContent = updates[index];
            index = (index + 1) % updates.length;
        }

        updateStatusSimulation(); 
        setInterval(updateStatusSimulation, 5000); 
    }
});