// Update cart badge
function updateCartBadge() {
    const badges = document.querySelectorAll('.badge');
    const cart = localStorage.getItem('cart') ? JSON.parse(localStorage.getItem('cart')) : [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    badges.forEach(badge => {
        badge.textContent = totalItems > 0 ? totalItems : '0';
    });
}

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

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    getLocation();
    updateCartBadge();

    // Load user profile from localStorage
    const userProfile = localStorage.getItem('userProfile');
    if (userProfile) {
        const user = JSON.parse(userProfile);
        const userInfo = document.querySelector('.user-info');
        if (userInfo) {
            userInfo.querySelector('h2').textContent = user.name;
            userInfo.querySelector('p').textContent = user.email;
        }
    }

    // Load orders count
    const orders = localStorage.getItem('orders') ? JSON.parse(localStorage.getItem('orders')) : [];
    const ordersLink = document.querySelector('a[href="./my%20orders/orders.html"]');
    if (ordersLink) {
        ordersLink.innerHTML = `
            <span>📦</span>
            <div>
                <h4>My Orders</h4>
                <p>${orders.length} order(s) placed</p>
            </div>
        `;
    }

    // Logout functionality
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            localStorage.removeItem('userProfile');
            localStorage.removeItem('isLoggedIn');
            alert('Logged out successfully');
            window.location.href = './login/login.html';
        });
    }
});
