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

// Update cart badge
function updateCartBadge() {
  const badges = document.querySelectorAll('.badge');
  const cart = getCart();
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  badges.forEach(badge => {
    badge.textContent = totalItems > 0 ? totalItems : '0';
  });
}

// Display cart items on page load
document.addEventListener('DOMContentLoaded', function() {
    // Get location on page load
    getLocation();
    
    const cart = getCart();
    const container = document.getElementById('cartItemsContainer');
    const emptyState = document.getElementById('emptyState');
    const cartContainer = document.getElementById('cartContainer');

    if (cart.length === 0) {
        cartContainer.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }

    cartContainer.style.display = 'grid';
    emptyState.style.display = 'none';

    let totalPrice = 0;

    cart.forEach((item, index) => {
        const itemCard = document.createElement('div');
        itemCard.className = 'cart-item';
        const itemTotal = item.price * item.quantity;
        totalPrice += itemTotal;
        
        itemCard.innerHTML = `
            <img src="https://images.unsplash.com/photo-${Math.random() > 0.5 ? '1604908177522-4027f34ad7b0' : '1548365328-8b849e6c7b74'}" alt="${item.name}">
            <div class="item-info">
                <h4>${item.name}</h4>
                <p>₹${item.price}</p>
            </div>
            <div class="quantity">
                <button onclick="decreaseQuantity(${index})">-</button>
                <span>${item.quantity}</span>
                <button onclick="increaseQuantity(${index})">+</button>
            </div>
            <button class="remove-btn" onclick="removeFromCart(${index})">🗑️</button>
        `;
        
        container.appendChild(itemCard);
    });

    // Update bill
    updateBill();

    // Setup location button
    const useLocationBtn = document.getElementById('use-location');
    if (useLocationBtn) {
        useLocationBtn.addEventListener('click', fillLocationFromGPS);
    }

    // Setup place order button
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', placeOrder);
    }

    // Update cart badge
    updateCartBadge();
});

// Update bill calculation
function updateBill() {
    const cart = getCart();
    let itemTotal = 0;
    
    cart.forEach(item => {
        itemTotal += item.price * item.quantity;
    });

    const deliveryFee = 40;
    const tax = Math.round(itemTotal * 0.05);
    const grandTotal = itemTotal + deliveryFee + tax;

    document.getElementById('itemTotal').textContent = `₹${itemTotal}`;
    document.getElementById('tax').textContent = `₹${tax}`;
    document.getElementById('grandTotal').textContent = `₹${grandTotal}`;
}

// Increase quantity
function increaseQuantity(index) {
    let cart = getCart();
    if (cart[index]) {
        cart[index].quantity += 1;
        localStorage.setItem('cart', JSON.stringify(cart));
        updateBill();
        updateCartBadge();
        location.reload();
    }
}

// Decrease quantity
function decreaseQuantity(index) {
    let cart = getCart();
    if (cart[index]) {
        if (cart[index].quantity > 1) {
            cart[index].quantity -= 1;
        } else {
            cart.splice(index, 1);
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        updateBill();
        updateCartBadge();
        location.reload();
    }
}

// Remove from cart
function removeFromCart(index) {
    let cart = getCart();
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateBill();
    updateCartBadge();
    location.reload();
}

// Fill location from GPS
function fillLocationFromGPS() {
    const btn = document.getElementById('use-location');
    const status = document.getElementById('loc-status');
    const addrInput = document.getElementById('delivery-address');

    function setStatus(msg) {
        if (status) status.textContent = msg;
    }

    if (!navigator.geolocation) {
        setStatus('Geolocation not supported');
        return;
    }

    btn.disabled = true;
    setStatus('Requesting location...');

    navigator.geolocation.getCurrentPosition(async function(pos) {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setStatus('Fetching address...');
        
        getAddressFromCoordinates(lat, lon)
            .then(address => {
                if (addrInput) {
                    addrInput.value = address;
                }
                setStatus('Location filled');
                btn.disabled = false;
            })
            .catch(error => {
                console.error('Geocoding error:', error);
                if (addrInput) {
                    addrInput.value = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
                }
                setStatus('Location filled');
                btn.disabled = false;
            });
    }, function(err) {
        setStatus('Location permission denied');
        btn.disabled = false;
    }, {enableHighAccuracy: true, timeout: 10000});
}

// Place order - redirect to payment page
function placeOrder() {
    const address = document.getElementById('delivery-address').value.trim();
    const phone = document.getElementById('phone-number').value.trim();
    const cart = getCart();

    if (!address) {
        alert('Please enter delivery address');
        return;
    }

    if (!phone) {
        alert('Please enter phone number');
        return;
    }

    if (cart.length === 0) {
        alert('Your cart is empty');
        return;
    }

    // Calculate totals
    let itemTotal = 0;
    cart.forEach(item => {
        itemTotal += item.price * item.quantity;
    });

    const deliveryFee = 40;
    const tax = Math.round(itemTotal * 0.05);
    const grandTotal = itemTotal + deliveryFee + tax;

    // Store order details for payment page
    const orderDetails = {
        items: cart,
        address: address,
        phone: phone,
        itemTotal: itemTotal,
        deliveryFee: deliveryFee,
        tax: tax,
        grandTotal: grandTotal,
        timestamp: new Date().toLocaleString()
    };

    localStorage.setItem('orderDetails', JSON.stringify(orderDetails));

    // Redirect to payment page
    window.location.href = '../payment/payment.html';
}

// Increase quantity
function increaseQuantity(index) {
    let cart = getCart();
    if (cart[index]) {
        cart[index].quantity += 1;
        localStorage.setItem('cart', JSON.stringify(cart));
        updateBill();
        updateCartBadge();
        location.reload();
    }
}

// Decrease quantity
function decreaseQuantity(index) {
    let cart = getCart();
    if (cart[index]) {
        if (cart[index].quantity > 1) {
            cart[index].quantity -= 1;
        } else {
            cart.splice(index, 1);
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        updateBill();
        updateCartBadge();
        location.reload();
    }
}

// Remove from cart
function removeFromCart(index) {
    let cart = getCart();
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateBill();
    updateCartBadge();
    location.reload();
}

// Calculate total
function calculateTotal() {
    const cart = getCart();
    let itemTotal = 0;
    
    cart.forEach(item => {
        itemTotal += item.price * item.quantity;
    });

    const deliveryFee = 40;
    const tax = Math.round(itemTotal * 0.05);
    return itemTotal + deliveryFee + tax;
}

// Fill location from GPS
function fillLocationFromGPS() {
    const btn = document.getElementById('use-location');
    const status = document.getElementById('loc-status');
    const addrInput = document.getElementById('delivery-address');

    function setStatus(msg) {
        if (status) status.textContent = msg;
    }

    if (!navigator.geolocation) {
        setStatus('Geolocation not supported');
        return;
    }

    btn.disabled = true;
    setStatus('Requesting location...');

    navigator.geolocation.getCurrentPosition(async function(pos) {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setStatus('Fetching address...');
        
        getAddressFromCoordinates(lat, lon)
            .then(address => {
                if (addrInput) {
                    addrInput.value = address;
                }
                setStatus('Location filled');
                btn.disabled = false;
            })
            .catch(error => {
                console.error('Geocoding error:', error);
                if (addrInput) {
                    addrInput.value = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
                }
                setStatus('Location filled');
                btn.disabled = false;
            });
    }, function(err) {
        setStatus('Location permission denied');
        btn.disabled = false;
    }, {enableHighAccuracy: true, timeout: 10000});
}
