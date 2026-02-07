// Get address from coordinates using Google Geocoding API
function getAddressFromCoordinates(lat, lon) {
  return new Promise((resolve, reject) => {
    if (!window.google) {
      reject('Google Maps API not loaded');
      return;
    }
    
    const geocoder = new google.maps.Geocoder();
    const latlng = new google.maps.LatLng(lat, lon);
    
    geocoder.geocode({ location: latlng }, function(results, status) {
      if (status === google.maps.GeocoderStatus.OK && results[0]) {
        const addressComponents = results[0].address_components;
        let city = '', area = '';
        
        addressComponents.forEach(component => {
          if (component.types.includes('locality')) {
            city = component.long_name;
          }
          if (component.types.includes('administrative_area_level_3')) {
            area = component.long_name;
          }
        });
        
        const address = area || city || results[0].formatted_address;
        resolve(address);
      } else {
        reject('Could not fetch address');
      }
    });
  });
}

// Get location button
function getLocation() {
    const locationBtn = document.getElementById('location-btn');
    if (locationBtn && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                
                getAddressFromCoordinates(lat, lng)
                  .then(address => {
                    locationBtn.textContent = `📍 ${address}`;
                    locationBtn.title = `${address} (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
                  })
                  .catch(error => {
                    console.error('Geocoding error:', error);
                    locationBtn.textContent = `📍 (${lat.toFixed(2)}, ${lng.toFixed(2)})`;
                    locationBtn.title = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
                  });
            },
            function(error) {
                console.log('Geolocation error:', error);
                locationBtn.textContent = '📍 Allow Location';
            }
        );
    }
}

// Get cart from localStorage
function getCart() {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
}

// Get favorites from localStorage
function getFavorites() {
    const favorites = localStorage.getItem('favorites');
    return favorites ? JSON.parse(favorites) : [];
}

// Get category from URL parameter
function getCategoryFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get('category') || 'Burgers';
}

// Update cart badge
function updateCartBadge() {
    const badges = document.querySelectorAll('.badge');
    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    badges.forEach(badge => {
        badge.textContent = totalItems > 0 ? totalItems : '0';
    });
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    // Get location on page load
    getLocation();
    
    // Update cart badge on page load
    updateCartBadge();
    
    const category = getCategoryFromURL();
    const items = getItemsByCategory(category);
    
    // Update page title and header
    document.title = category;
    const headerLogo = document.querySelector('.header .logo');
    if (headerLogo) {
        headerLogo.textContent = `🍕 ${category}`;
    }
    
    // Update category info title
    const categoryTitle = document.querySelector('.category-info h2');
    if (categoryTitle) {
        categoryTitle.textContent = `Order Your Favourite ${category}`;
    }

    // Render items
    const itemsGrid = document.querySelector('.items-grid');
    if (itemsGrid) {
        itemsGrid.innerHTML = '';
        
        if (items.length === 0) {
            itemsGrid.innerHTML = '<p>No items available in this category</p>';
            return;
        }

        items.forEach(item => {
            const isFavorited = getFavorites().some(fav => fav.id === item.id);
            
            const itemCard = document.createElement('div');
            itemCard.className = 'item-card';
            itemCard.innerHTML = `
                <img src="${item.img}" alt="${item.name}">
                <div class="item-content">
                    <h3>${item.name}</h3>
                    <p class="restaurant">${item.restaurant}</p>
                    <div class="rating">
                        ⭐ ${item.rating} <span>(${item.reviews})</span>
                    </div>
                    <div class="bottom">
                        <span class="price">₹${item.price}</span>
                        <div class="actions">
                            <button class="fav ${isFavorited ? 'active' : ''}" onclick="toggleFavorite(${item.id}, this)">
                                ${isFavorited ? '❤️' : '🤍'}
                            </button>
                            <button class="cart" onclick="addToCartItem(${item.id}, '${item.name}', ${item.price})">Add</button>
                        </div>
                    </div>
                </div>
            `;
            itemsGrid.appendChild(itemCard);
        });
    }

    // Update cart badge
    updateCartBadge();
});

// Add item to cart
function addToCartItem(itemId, itemName, price) {
    let cart = getCart();
    
    const existingItem = cart.find(item => item.id === itemId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: itemId,
            name: itemName,
            price: price,
            quantity: 1
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
    alert(`${itemName} added to cart!`);
    
    // Update cart page if open
    if (window.location.pathname.includes('cart.html')) {
        location.reload();
    }
}

// Toggle favorite
function toggleFavorite(itemId, button) {
    const item = getItemById(itemId);
    const category = getCategoryFromURL();
    
    if (!item) return;
    
    let favorites = getFavorites();
    const index = favorites.findIndex(fav => fav.id === itemId);
    
    if (index > -1) {
        // Remove from favorites
        favorites.splice(index, 1);
        button.textContent = '🤍';
        button.classList.remove('active');
        alert(`${item.name} removed from favorites!`);
    } else {
        // Add to favorites
        favorites.push({
            id: item.id,
            name: item.name,
            restaurant: item.restaurant,
            rating: item.rating,
            reviews: item.reviews,
            price: item.price,
            img: item.img,
            category: category
        });
        button.textContent = '❤️';
        button.classList.add('active');
        alert(`${item.name} added to favorites!`);
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
    
    // Update favorites page if open
    if (window.location.pathname.includes('favourites.html')) {
        location.reload();
    }
}

// Setup navigation links
document.addEventListener('DOMContentLoaded', function() {
    // Add navigation links
    const nav = document.querySelector('header .nav-center');
    if (!nav) {
        const header = document.querySelector('header');
        if (header) {
            const navHTML = `
                <nav class="nav-center" style="display: flex; gap: 20px; align-items: center;">
                    <a href="../../home/homepage.html" style="text-decoration: none; color: #1c1c1c;">🏠 Home</a>
                    <a href="../../favorites/favourites.html" style="text-decoration: none; color: #1c1c1c;">❤️ Favorites</a>
                    <a href="../../cart/cart.html" style="text-decoration: none; color: #1c1c1c; display: flex; align-items: center; gap: 5px;">
                        🛒 Cart <span class="badge" style="background: #ff4d4f; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px;">0</span>
                    </a>
                </nav>
            `;
            header.innerHTML = navHTML;
            updateCartBadge();
        }
    }
});
