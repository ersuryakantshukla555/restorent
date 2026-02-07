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

    // Check if already logged in
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (isLoggedIn) {
        window.location.href = '../profile.html';
        return;
    }

    // Login form submission
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const phone = document.getElementById('phoneInput').value.trim();

            if (!phone) {
                alert('Please enter phone number');
                return;
            }

            if (phone.length !== 10) {
                alert('Phone number must be 10 digits');
                return;
            }

            // Login with just phone number
            let users = JSON.parse(localStorage.getItem('users') || '[]');
            let user = users.find(u => u.phone === phone);

            // If user doesn't exist, create one
            if (!user) {
                user = {
                    name: 'User',
                    email: '',
                    phone: phone,
                    createdAt: new Date().toLocaleString()
                };
                users.push(user);
                localStorage.setItem('users', JSON.stringify(users));
            }

            // Login successful
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userProfile', JSON.stringify({
                name: user.name,
                email: user.email,
                phone: user.phone
            }));
            alert('Login successful! Welcome 👋');
            window.location.href = '../profile.html';
        });
    }
});

