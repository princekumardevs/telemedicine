const API_URL = window.ADMIN_API_URL || 'http://localhost:3001/api';

const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const userBar = document.getElementById('userBar');
const adminLabel = document.getElementById('adminLabel');
const loginError = document.getElementById('loginError');
const dashBanner = document.getElementById('dashBanner');

const sendOtpForm = document.getElementById('sendOtpForm');
const verifyOtpForm = document.getElementById('verifyOtpForm');
const phoneInput = document.getElementById('phoneInput');
const otpInput = document.getElementById('otpInput');

function showLoginError(msg) {
  loginError.textContent = msg;
  loginError.classList.remove('hidden');
}

function clearLoginError() {
  loginError.classList.add('hidden');
}

function showBanner(msg) {
  dashBanner.textContent = msg;
  dashBanner.classList.remove('hidden');
}

function getToken() {
  return localStorage.getItem('adminToken');
}

async function apiFetch(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

sendOtpForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearLoginError();
  const phone = phoneInput.value.replace(/\D/g, '');
  if (phone.length !== 10) {
    showLoginError('Enter a valid 10-digit phone number.');
    return;
  }
  try {
    await apiFetch('/auth/admin/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phone: `+91${phone}` }),
    });
    sendOtpForm.classList.add('hidden');
    verifyOtpForm.classList.remove('hidden');
  } catch (err) {
    showLoginError(err.message);
  }
});

verifyOtpForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearLoginError();
  const phone = phoneInput.value.replace(/\D/g, '');
  const otp = otpInput.value.trim();
  try {
    const data = await apiFetch('/auth/admin/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phone: `+91${phone}`, otp }),
    });
    localStorage.setItem('adminToken', data.token);
    localStorage.setItem('adminProfile', JSON.stringify(data.user || data.admin));
    await enterDashboard();
  } catch (err) {
    showLoginError(err.message);
  }
});

document.getElementById('backToPhoneBtn').addEventListener('click', () => {
  verifyOtpForm.classList.add('hidden');
  sendOtpForm.classList.remove('hidden');
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.removeItem('adminToken');
  localStorage.removeItem('adminProfile');
  dashboardSection.classList.add('hidden');
  userBar.classList.add('hidden');
  loginSection.classList.remove('hidden');
});

document.getElementById('refreshBtn').addEventListener('click', loadDashboardData);

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.className = 'tab-btn px-4 py-2 rounded-md text-sm font-medium bg-white border';
    });
    btn.className = 'tab-btn px-4 py-2 rounded-md text-sm font-medium bg-blue-900 text-white';
    ['doctors', 'patients', 'appointments', 'csc'].forEach((t) => {
      document.getElementById(`tab-${t}`).classList.toggle('hidden', t !== tab);
    });
  });
});

async function toggleVerify(doctorId, verified) {
  try {
    const res = await apiFetch('/admin/verify-doctor', {
      method: 'POST',
      body: JSON.stringify({ doctorId, verified }),
    });
    showBanner(res.message);
    await loadDashboardData();
  } catch (err) {
    showBanner(err.message);
  }
}

async function toggleAccountActive(userId, active) {
  try {
    const res = await apiFetch(`/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ active }),
    });
    showBanner(res.message);
    await loadDashboardData();
  } catch (err) {
    showBanner(err.message);
  }
}

async function deleteCsc(id) {
  try {
    const res = await apiFetch(`/csc/${id}`, { method: 'DELETE' });
    showBanner(res.message);
    await loadDashboardData();
  } catch (err) {
    showBanner(err.message);
  }
}

window.toggleVerify = toggleVerify;
window.toggleAccountActive = toggleAccountActive;
window.deleteCsc = deleteCsc;

document.getElementById('addCscForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await apiFetch('/csc', {
      method: 'POST',
      body: JSON.stringify({
        name: document.getElementById('cscName').value.trim(),
        phone: document.getElementById('cscPhone').value.trim(),
        pincode: document.getElementById('cscPincode').value.trim(),
        address: document.getElementById('cscAddress').value.trim(),
        state: document.getElementById('cscState').value.trim(),
        lat: Number(document.getElementById('cscLat').value),
        lng: Number(document.getElementById('cscLng').value),
        openHours: document.getElementById('cscHours').value.trim() || '9:00 AM - 6:00 PM',
      }),
    });
    e.target.reset();
    showBanner('CSC center added.');
    await loadDashboardData();
  } catch (err) {
    showBanner(err.message);
  }
});

async function loadDashboardData() {
  try {
    const [analytics, docsData, patientsData, aptsData, cscData] = await Promise.all([
      apiFetch('/admin/analytics'),
      apiFetch('/admin/doctors'),
      apiFetch('/admin/patients'),
      apiFetch('/admin/appointments'),
      apiFetch('/csc'),
    ]);

    document.getElementById('statDoctors').textContent = analytics.doctors.total;
    document.getElementById('statDoctorsSub').textContent =
      `${analytics.doctors.verified} verified · ${analytics.doctors.pending} pending · ${analytics.doctors.online} online`;
    document.getElementById('statPatients').textContent = analytics.patients.total;
    document.getElementById('statAppointments').textContent = analytics.appointments.total;
    document.getElementById('statConsultSub').textContent =
      `${analytics.appointments.upcoming} upcoming · ${analytics.consultations.successRate}% call completion`;
    document.getElementById('statHealth').textContent = analytics.system.status.toUpperCase();
    document.getElementById('statUptime').textContent = `Uptime: ${analytics.system.uptimeSeconds}s`;

    const doctorsBody = document.getElementById('doctorsBody');
    doctorsBody.innerHTML =
      (docsData.doctors || [])
        .map((d) => {
          const isActive = d.active !== false;
          return `
        <tr>
          <td class="p-3 font-medium">${d.name || '—'}</td>
          <td class="p-3">${d.speciality || '—'}</td>
          <td class="p-3">${d.licenseNumber || '—'}</td>
          <td class="p-3">${d.phone || '—'}</td>
          <td class="p-3">
            <span class="px-2 py-1 rounded text-xs font-medium ${
              d.verified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
            }">${d.verified ? 'Verified' : 'Pending'}</span>
          </td>
          <td class="p-3">
            <span class="px-2 py-1 rounded text-xs font-medium ${
              isActive ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'
            }">${isActive ? 'Active' : 'Suspended'}</span>
          </td>
          <td class="p-3 flex flex-wrap gap-2">
            <button onclick="toggleVerify('${d._id}', ${!d.verified})"
              class="px-3 py-1 rounded text-xs font-medium ${
                d.verified ? 'border border-orange-300 text-orange-700 hover:bg-orange-50' : 'bg-green-600 text-white hover:bg-green-700'
              }">
              ${d.verified ? 'Revoke' : 'Verify Doctor'}
            </button>
            <button onclick="toggleAccountActive('${d._id}', ${!isActive})"
              class="px-3 py-1 rounded text-xs font-medium border ${
                isActive ? 'border-red-300 text-red-700 hover:bg-red-50' : 'border-blue-300 text-blue-700 hover:bg-blue-50'
              }">
              ${isActive ? 'Suspend' : 'Activate'}
            </button>
          </td>
        </tr>`;
        })
        .join('') || '<tr><td colspan="7" class="p-6 text-center text-slate-500">No doctors registered yet.</td></tr>';

    const patientsBody = document.getElementById('patientsBody');
    patientsBody.innerHTML =
      (patientsData.patients || [])
        .map((p) => {
          const isActive = p.active !== false;
          return `
        <tr>
          <td class="p-3 font-medium">${p.name || 'Unnamed Patient'}</td>
          <td class="p-3">${p.phone || '—'}</td>
          <td class="p-3 capitalize">${p.gender || '—'}</td>
          <td class="p-3">${p.bloodGroup || '—'}</td>
          <td class="p-3">
            <span class="px-2 py-1 rounded text-xs font-medium ${
              isActive ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'
            }">${isActive ? 'Active' : 'Suspended'}</span>
          </td>
          <td class="p-3">
            <button onclick="toggleAccountActive('${p._id}', ${!isActive})"
              class="px-3 py-1 rounded text-xs font-medium border ${
                isActive ? 'border-red-300 text-red-700 hover:bg-red-50' : 'border-blue-300 text-blue-700 hover:bg-blue-50'
              }">
              ${isActive ? 'Suspend' : 'Activate'}
            </button>
          </td>
        </tr>`;
        })
        .join('') || '<tr><td colspan="6" class="p-6 text-center text-slate-500">No patients registered yet.</td></tr>';

    const appointmentsBody = document.getElementById('appointmentsBody');
    appointmentsBody.innerHTML =
      (aptsData.appointments || [])
        .map(
          (a) => `
        <tr>
          <td class="p-3">${a.patient?.name || a.patient?.phone || 'Patient'}</td>
          <td class="p-3">${a.doctor?.name || 'Doctor'} (${a.doctor?.speciality || ''})</td>
          <td class="p-3">${a.datetime ? new Date(a.datetime).toLocaleString('en-IN') : '—'}</td>
          <td class="p-3 capitalize">${a.status || '—'}</td>
        </tr>`,
        )
        .join('') || '<tr><td colspan="4" class="p-6 text-center text-slate-500">No appointments yet.</td></tr>';

    const cscBody = document.getElementById('cscBody');
    cscBody.innerHTML =
      (cscData.centers || [])
        .map(
          (c) => `
        <tr>
          <td class="p-3 font-medium">${c.name}</td>
          <td class="p-3">${c.address}</td>
          <td class="p-3">${c.pincode}</td>
          <td class="p-3">${c.phone}</td>
          <td class="p-3">
            <button onclick="deleteCsc('${c.id}')"
              class="px-3 py-1 rounded text-xs font-medium border border-red-300 text-red-700 hover:bg-red-50">
              Delete
            </button>
          </td>
        </tr>`,
        )
        .join('') || '<tr><td colspan="5" class="p-6 text-center text-slate-500">No CSC centers found.</td></tr>';
  } catch (err) {
    showBanner(err.message);
  }
}

async function enterDashboard() {
  const profileRaw = localStorage.getItem('adminProfile');
  const profile = profileRaw ? JSON.parse(profileRaw) : {};
  adminLabel.textContent = profile.name || profile.phone || 'Admin';
  loginSection.classList.add('hidden');
  userBar.classList.remove('hidden');
  userBar.classList.add('flex');
  dashboardSection.classList.remove('hidden');
  await loadDashboardData();
}

if (getToken()) {
  enterDashboard();
}
