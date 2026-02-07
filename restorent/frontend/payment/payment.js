// Update navbar badge
function updateCartBadge() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const badge = document.querySelectorAll('.badge');
  const count = cart.length;
  badge.forEach(b => b.textContent = count);
}

// Load order details from localStorage
function loadOrderDetails() {
  const orderDetails = JSON.parse(localStorage.getItem('orderDetails')) || {};
  
  const itemTotal = orderDetails.itemTotal || 0;
  const deliveryFee = 40;
  const tax = Math.round(itemTotal * 0.05);
  const grandTotal = itemTotal + deliveryFee + tax;

  document.getElementById('itemTotal').textContent = '₹' + itemTotal;
  document.getElementById('deliveryFee').textContent = '₹' + deliveryFee;
  document.getElementById('tax').textContent = '₹' + tax;
  document.getElementById('grandTotal').textContent = '₹' + grandTotal;
}

// Handle payment confirmation
document.getElementById('confirmPayBtn').addEventListener('click', function() {
  const selectedPayment = document.querySelector('input[name="payment"]:checked').value;
  const orderDetails = JSON.parse(localStorage.getItem('orderDetails')) || {};
  
  // Create order object
  const order = {
    orderId: 'ORD' + Date.now(),
    items: JSON.parse(localStorage.getItem('cart')) || [],
    paymentMethod: selectedPayment,
    deliveryAddress: orderDetails.address || '',
    phone: orderDetails.phone || '',
    itemTotal: orderDetails.itemTotal || 0,
    deliveryFee: 40,
    tax: Math.round((orderDetails.itemTotal || 0) * 0.05),
    grandTotal: (orderDetails.itemTotal || 0) + 40 + Math.round((orderDetails.itemTotal || 0) * 0.05),
    orderStatus: 'Confirmed',
    timestamp: new Date().toLocaleString()
  };

  // Save order to orders list
  let orders = JSON.parse(localStorage.getItem('orders')) || [];
  orders.push(order);
  localStorage.setItem('orders', JSON.stringify(orders));

  // Clear cart and orderDetails
  localStorage.removeItem('cart');
  localStorage.removeItem('orderDetails');

  // Show success message
  alert('✅ Order Placed Successfully!\n\nOrder ID: ' + order.orderId + '\n\nThank you for ordering with FoodHub!');

  // Redirect to home
  window.location.href = '../home/homepage.html';
});

// LocationButton functionality
document.getElementById('location-btn').addEventListener('click', function() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      function(position) {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        
        // Show detected location
        document.getElementById('location-btn').textContent = '📍 Location Detected';
        
        // Try to get address from coordinates using Reverse Geocoding
        const geocoder = new google.maps.Geocoder();
        const latlng = {lat: lat, lng: lng};
        
        geocoder.geocode({location: latlng}, function(results, status) {
          if (status === google.maps.GeocoderStatus.OK && results[0]) {
            const address = results[0].formatted_address;
            document.getElementById('location-btn').textContent = '📍 ' + address.split(',')[0];
          }
        });
      },
      function() {
        alert('Unable to detect location. Please enable location services.');
      }
    );
  } else {
    alert('Geolocation not supported by your browser.');
  }
});

// Initialize on page load
window.addEventListener('DOMContentLoaded', function() {
  updateCartBadge();
  loadOrderDetails();
});

// Update badge whenever cart changes
window.addEventListener('storage', function() {
  updateCartBadge();
});
