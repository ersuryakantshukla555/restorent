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

// Update cart badge
function updateCartBadge() {
    const badges = document.querySelectorAll('.badge');
    const cart = localStorage.getItem('cart') ? JSON.parse(localStorage.getItem('cart')) : [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    badges.forEach(badge => {
        badge.textContent = totalItems > 0 ? totalItems : '0';
    });
}

// Page initialization
document.addEventListener('DOMContentLoaded', function() {
    // Get location on page load
    getLocation();
    
    // Update cart badge on page load
    updateCartBadge();
});
