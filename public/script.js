const bookingForm = document.getElementById('booking-form');
const dateInput = document.getElementById('date');
const timeSelect = document.getElementById('time');
const statusMessage = document.getElementById('status-message');
const phoneInput = document.getElementById('phone');

// Strip any non-numeric characters immediately as the user types
phoneInput.addEventListener('input', () => {
  phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 10);
});

const availableSlots = [
  "09:00", "10:00", "11:00", "12:00", 
  "13:00", "14:00", "15:00", "16:00"
];

const today = new Date().toISOString().split('T')[0];
dateInput.setAttribute('min', today);

// Fetch only unavailable times for the selected date
dateInput.addEventListener('change', async () => {
  const selectedDate = dateInput.value;
  timeSelect.innerHTML = '<option value="">Loading slots...</option>';

  try {
    const response = await fetch(`/api/booked-slots?date=${selectedDate}`);
    const bookedTimesForDate = await response.json();

    timeSelect.innerHTML = '<option value="">-- Choose a time --</option>';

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
  } catch (error) {
    console.error('Error loading slots:', error);
    timeSelect.innerHTML = '<option value="">Error loading times</option>';
  }
});

// Submit booking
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
  } catch (error) {
    console.error('Booking failed:', error);
  }
}); 