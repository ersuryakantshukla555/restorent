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

// Get current location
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

// Get favorites from localStorage
function getFavorites() {
    const favorites = localStorage.getItem('favorites');
    return favorites ? JSON.parse(favorites) : [];
}

// Get cart from localStorage
function getCart() {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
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

// Display favorites on page load
document.addEventListener('DOMContentLoaded', function() {
    // Auto-detect and display location on page load
    getLocation();
    
    const favorites = getFavorites();
    const container = document.getElementById('favoritesContainer');
    const emptyState = document.getElementById('emptyState');

    if (favorites.length === 0) {
        container.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }

    container.style.display = 'grid';
    emptyState.style.display = 'none';

    favorites.forEach((item, index) => {
        const itemCard = document.createElement('div');
        itemCard.className = 'fav-card';
        itemCard.innerHTML = `
            <img src="${item.img}" alt="${item.name}" class="item-image">
            <div class="fav-info">
                <h3>${item.name}</h3>
                <p class="restaurant">${item.restaurant || 'Restaurant'}</p>
                <div class="rating">
                    ⭐ ${item.rating || 4.5} <span>(${item.reviews || 0})</span>
                </div>
                <span class="price">₹${item.price}</span>
            </div>
            <div class="fav-actions">
                <button class="add-btn" onclick="addToCart(${index})">Add</button>
                <button class="remove-btn" onclick="removeFromFavorites(${index})">✖</button>
            </div>
        `;
        container.appendChild(itemCard);
    });

    // Update cart badge
    updateCartBadge();
});

// Remove from favorites
function removeFromFavorites(index) {
    let favorites = getFavorites();
    const itemName = favorites[index].name;
    favorites.splice(index, 1);
    localStorage.setItem('favorites', JSON.stringify(favorites));
    alert(itemName + ' removed from favorites!');
    location.reload();
}

// Add to cart from favorites
function addToCart(index) {
    const favorites = getFavorites();
    const item = favorites[index];
    
    let cart = getCart();
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: 1
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
    alert(item.name + ' added to cart!');
}
