const bookingForm = document.getElementById('booking-form');
const dateInput = document.getElementById('date');
const timeSelect = document.getElementById('time');
const bookingList = document.getElementById('booking-list');
const statusMessage = document.getElementById('status-message');

// Standard salon operating hours
const availableSlots = [
  "09:00","11:00", "12:00", 
  "13:00", "14:00", "15:00"
];

// Prevent selecting past dates
const today = new Date().toISOString().split('T')[0];
dateInput.setAttribute('min', today);

// Load existing bookings from browser storage
let bookings = JSON.parse(localStorage.getItem('salonBookings')) || [];

// Update available time slots when the user picks a date
dateInput.addEventListener('change', () => {
  const selectedDate = dateInput.value;
  timeSelect.innerHTML = '<option value="">-- Choose a time --</option>';

  const bookedTimesForDate = bookings
    .filter(b => b.date === selectedDate)
    .map(b => b.time);

  availableSlots.forEach(slot => {
    const option = document.createElement('option');
    option.value = slot;

    if (bookedTimesForDate.includes(slot)) {
      option.textContent = `${slot} (Booked)`;
      option.disabled = true;
    } else {
      option.textContent = slot;
    }
    timeSelect.appendChild(option);
  });
});

// Handle form submission
bookingForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const newBooking = {
    id: Date.now(),
    service: document.getElementById('service').value,
    date: dateInput.value,
    time: timeSelect.value,
    name: document.getElementById('name').value,
    phone: document.getElementById('phone').value
  };

  bookings.push(newBooking);
  localStorage.setItem('salonBookings', JSON.stringify(bookings));

  // Show confirmation message
  statusMessage.textContent = `Confirmed! ${newBooking.name}, your ${newBooking.service} is booked for ${newBooking.date} at ${newBooking.time}.`;
  statusMessage.classList.remove('hidden');

  bookingForm.reset();
  timeSelect.innerHTML = '<option value="">-- Select a date first --</option>';
  renderBookings();
});

// Display bookings on screen
function renderBookings() {
  bookingList.innerHTML = '';

  if (bookings.length === 0) {
    bookingList.innerHTML = '<li class="empty-msg">No appointments booked yet.</li>';
    return;
  }

  bookings.forEach(booking => {
    const li = document.createElement('li');
    li.innerHTML = `
      <strong>${booking.service}</strong><br>
      📅 ${booking.date} at ⏰ ${booking.time}<br>
      👤 ${booking.name} (${booking.phone})
    `;
    bookingList.appendChild(li);
  });
}

// Initial render on page load
renderBookings();

 
  