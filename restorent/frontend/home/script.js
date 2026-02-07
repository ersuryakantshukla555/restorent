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
        // Extract city and area from address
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

// Location Button Functionality
document.addEventListener('DOMContentLoaded', function() {
  const locationBtn = document.getElementById('location-btn');
  
  // Update cart badge on page load
  updateCartBadge();
  
  if (locationBtn && navigator.geolocation) {
    // Detect location on page load
    navigator.geolocation.getCurrentPosition(
      function(position) {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        
        getAddressFromCoordinates(lat, lon)
          .then(address => {
            locationBtn.textContent = `📍 ${address}`;
            locationBtn.title = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
          })
          .catch(error => {
            console.error('Geocoding error:', error);
            locationBtn.textContent = '📍 Detecting...';
          });
      },
      function(error) {
        locationBtn.textContent = '📍 Set Location';
        console.error('Geolocation error:', error);
      }
    );

    // Click handler to manually set location
    locationBtn.addEventListener('click', function() {
      if (navigator.geolocation) {
        locationBtn.textContent = '📍 Detecting...';
        locationBtn.disabled = true;
        
        navigator.geolocation.getCurrentPosition(
          function(position) {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            
            getAddressFromCoordinates(lat, lon)
              .then(address => {
                locationBtn.textContent = `📍 ${address}`;
                locationBtn.title = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
                locationBtn.disabled = false;
              })
              .catch(error => {
                console.error('Geocoding error:', error);
                locationBtn.textContent = '📍 Try Again';
                locationBtn.disabled = false;
              });
          },
          function(error) {
            locationBtn.textContent = '📍 Allow Location';
            locationBtn.disabled = false;
            console.error('Geolocation error:', error);
          }
        );
      }
    });
  }

  // Category Card Click Handler
  const categoryCards = document.querySelectorAll('.category-card');
  categoryCards.forEach(card => {
    const categoryName = card.getAttribute('data-name');
    
    // Card click handler (navigate to items)
    card.addEventListener('click', function(e) {
      // Navigate to category items page with category name as parameter
      const categoryPath = `../category-items/category-items.html?category=${encodeURIComponent(categoryName)}`;
      console.log('Navigating to:', categoryPath);
      window.location.href = categoryPath;
    });
    
    // Add hover effect feedback
    card.style.cursor = 'pointer';
  });

  // Search functionality
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', function(e) {
      const searchTerm = e.target.value.toLowerCase();
      categoryCards.forEach(card => {
        const categoryName = card.getAttribute('data-name').toLowerCase();
        if (categoryName.includes(searchTerm)) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  }

  // Sort functionality
  const sortSelect = document.getElementById('sortSelect');
  if (sortSelect) {
    sortSelect.addEventListener('change', function(e) {
      const sortValue = e.target.value;
      const categoryList = document.getElementById('categoryList');
      const cards = Array.from(categoryList.querySelectorAll('.category-card'));
      
      if (sortValue === 'az') {
        cards.sort((a, b) => {
          return a.getAttribute('data-name').localeCompare(b.getAttribute('data-name'));
        });
      } else if (sortValue === 'default') {
        // Keep original order - reload categories
        window.location.reload();
      }
      
      cards.forEach(card => {
        categoryList.appendChild(card);
      });
    });
  }
});

