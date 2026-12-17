const bookingForm = document.getElementById('booking-form');
const dateInput = document.getElementById('date');
const timeSelect = document.getElementById('time');
const bookingList = document.getElementById('booking-list');
const statusMessage = document.getElementById('status-message');

const availableSlots = [
  "09:00", "10:00", "11:00", "12:00", 
  "13:00", "14:00", "15:00", "16:00"
];

const today = new Date().toISOString().split('T')[0];
dateInput.setAttribute('min', today);

let bookings = [];

// Fetch all bookings from the Node.js backend
async function loadBookings() {
  try {
    const response = await fetch('/api/bookings');
    bookings = await response.json();
    renderBookings();
  } catch (error) {
    console.error('Error loading bookings:', error);
  }
}

// Update available time slots when date changes
dateInput.addEventListener('change', async () => {
  await loadBookings(); // Refresh data so slots are up to date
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

// Send new booking to the Node.js backend
bookingForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const newBooking = {
    service: document.getElementById('service').value,
    date: dateInput.value,
    time: timeSelect.value,
    name: document.getElementById('name').value,
    phone: document.getElementById('phone').value
  };

  try {
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newBooking)
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.error || 'Could not complete booking.');
      return;
    }

    statusMessage.textContent = `Confirmed! ${data.name}, your ${data.service} is booked for ${data.date} at ${data.time}.`;
    statusMessage.classList.remove('hidden');

    bookingForm.reset();
    timeSelect.innerHTML = '<option value="">-- Select a date first --</option>';
    await loadBookings();
  } catch (error) {
    console.error('Booking failed:', error);
  }
});

// Render bookings on screen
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

// Initial load
loadBookings();