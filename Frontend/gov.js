// Comprehensive District List for India
const stateDistricts = {
  "Andhra Pradesh": ["Alluri Sitharama Raju", "Anakapalli", "Ananthapuramu", "Annamayya", "Bapatla", "Chittoor", "Dr. B.R. Ambedkar Konaseema", "East Godavari", "Eluru", "Guntur", "Kakinada", "Krishna", "Kurnool", "Nandyal", "NTR", "Palnadu", "Parvathipuram Manyam", "Prakasam", "Sri Potti Sriramulu Nellore", "Sri Sathya Sai", "Srikakulam", "Tirupati", "Visakhapatnam", "Vizianagaram", "West Godavari", "Y.S.R. Kadapa"],
  "Arunachal Pradesh": ["Anjaw", "Changlang", "Dibang Valley", "East Kameng", "East Siang", "Itanagar Capital Complex", "Kamle", "Kra Daadi", "Kurung Kumey", "Lepa Rada", "Lohit", "Longding", "Lower Dibang Valley", "Lower Siang", "Lower Subansiri", "Namsai", "Pakke Kessang", "Papum Pare", "Shi Yomi", "Siang", "Tawang", "Tirap", "Upper Siang", "Upper Subansiri", "West Kameng", "West Siang"],
  "Assam": ["Baksa", "Barpeta", "Biswanath", "Bongaigaon", "Cachar", "Charaideo", "Chirang", "Darrang", "Dhemaji", "Dhubri", "Dibrugarh", "Dima Hasao", "Goalpara", "Golaghat", "Hailakandi", "Hojai", "Jorhat", "Kamrup", "Kamrup Metropolitan", "Karbi Anglong", "Karimganj", "Kokrajhar", "Lakhimpur", "Majuli", "Morigaon", "Nagaon", "Nalbari", "Sivasagar", "Sonitpur", "South Salmara-Mankachar", "Tinsukia", "Udalguri", "West Karbi Anglong"],
  "Bihar": ["Araria", "Arwal", "Aurangabad", "Banka", "Begusarai", "Bhagalpur", "Bhojpur", "Buxar", "Darbhanga", "East Champaran", "Gaya", "Gopalganj", "Jamui", "Jehanabad", "Kaimur", "Katihar", "Khagaria", "Kishanganj", "Lakhisarai", "Madhepura", "Madhubani", "Munger", "Muzaffarpur", "Nalanda", "Nawada", "Patna", "Purnia", "Rohtas", "Saharsa", "Samastipur", "Saran", "Sheikhpura", "Sheohar", "Sitamarhi", "Siwan", "Supaul", "Vaishali", "West Champaran"],
  "Chhattisgarh": ["Balod", "Baloda Bazar", "Balrampur", "Bastar", "Bemetara", "Bijapur", "Bilaspur", "Dantewada", "Dhamtari", "Durg", "Gariaband", "Janjgir-Champa", "Jashpur", "Kabirdham", "Kanker", "Kondagaon", "Korba", "Koriya", "Mahasamund", "Mungeli", "Narayanpur", "Raigarh", "Raipur", "Rajnandgaon", "Sukma", "Surajpur", "Surguja"],
  "Goa": ["North Goa", "South Goa"],
  "Gujarat": ["Ahmedabad", "Amreli", "Anand", "Aravalli", "Banaskantha", "Bharuch", "Bhavnagar", "Botad", "Chhota Udaipur", "Dahod", "Dang", "Devbhoomi Dwarka", "Gandhinagar", "Gir Somnath", "Jamnagar", "Junagadh", "Kheda", "Kutch", "Mahisagar", "Mehsana", "Morbi", "Narmada", "Navsari", "Panchmahal", "Patan", "Porbandar", "Rajkot", "Sabarkantha", "Surat", "Surendranagar", "Tapi", "Vadodara", "Valsad"],
  "Haryana": ["Ambala", "Bhiwani", "Charkhi Dadri", "Faridabad", "Fatehabad", "Gurugram", "Hisar", "Jhajjar", "Jind", "Kaithal", "Karnal", "Kurukshetra", "Mahendragarh", "Nuh", "Palwal", "Panchkula", "Panipat", "Rewari", "Rohtak", "Sirsa", "Sonipat", "Yamunanagar"],
  "Himachal Pradesh": ["Bilaspur", "Chamba", "Hamirpur", "Kangra", "Kinnaur", "Kullu", "Lahaul and Spiti", "Mandi", "Shimla", "Sirmaur", "Solan", "Una"],
  "Jharkhand": ["Bokaro", "Chatra", "Deoghar", "Dhanbad", "Dumka", "East Singhbhum", "Garhwa", "Giridih", "Godda", "Gumla", "Hazaribagh", "Jamtara", "Khunti", "Koderma", "Latehar", "Lohardaga", "Pakur", "Palamu", "Ramgarh", "Ranchi", "Sahibganj", "Saraikela Kharsawan", "Simdega", "West Singhbhum"],
  "Karnataka": ["Bagalkot", "Ballari", "Belagavi", "Bengaluru Rural", "Bengaluru Urban", "Bidar", "Chamarajanagar", "Chikkaballapur", "Chikkamagaluru", "Chitradurga", "Dakshina Kannada", "Davanagere", "Dharwad", "Gadag", "Hassan", "Haveri", "Kalaburagi", "Kodagu", "Kolar", "Koppal", "Mandya", "Mysuru", "Raichur", "Ramanagara", "Shivamogga", "Tumakuru", "Udupi", "Uttara Kannada", "Vijayapura", "Yadgir"],
  "Kerala": ["Alappuzha", "Ernakulam", "Idukki", "Kannur", "Kasaragod", "Kollam", "Kottayam", "Kozhikode", "Malappuram", "Palakkad", "Pathanamthitta", "Thiruvananthapuram", "Thrissur", "Wayanad"],
  "Madhya Pradesh": ["Agar Malwa", "Alirajpur", "Anuppur", "Ashoknagar", "Balaghat", "Barwani", "Betul", "Bhind", "Bhopal", "Burhanpur", "Chhatarpur", "Chhindwara", "Damoh", "Datia", "Dewas", "Dhar", "Dindori", "Guna", "Gwalior", "Harda", "Hoshangabad", "Indore", "Jabalpur", "Jhabua", "Katni", "Khandwa", "Khargone", "Mandla", "Mandsaur", "Morena", "Narsinghpur", "Neemuch", "Panna", "Raisen", "Rajgarh", "Ratlam", "Rewa", "Sagar", "Satna", "Sehore", "Seoni", "Shahdol", "Shajapur", "Sheopur", "Shivpuri", "Sidhi", "Singrauli", "Tikamgarh", "Ujjain", "Umaria", "Vidisha"],
  "Maharashtra": ["Ahmednagar", "Akola", "Amravati", "Aurangabad", "Beed", "Bhandara", "Buldhana", "Chandrapur", "Dhule", "Gadchiroli", "Gondia", "Hingoli", "Jalgaon", "Jalna", "Kolhapur", "Latur", "Mumbai City", "Mumbai Suburban", "Nagpur", "Nanded", "Nandurbar", "Nashik", "Osmanabad", "Palghar", "Parbhani", "Pune", "Raigad", "Ratnagiri", "Sangli", "Satara", "Sindhudurg", "Solapur", "Thane", "Wardha", "Washim", "Yavatmal"],
  "Manipur": ["Bishnupur", "Chandel", "Churachandpur", "Imphal East", "Imphal West", "Jiribam", "Kakching", "Kamjong", "Kangpokpi", "Noney", "Pherzawl", "Senapati", "Tamenglong", "Tengnoupal", "Thoubal", "Ukhrul"],
  "Meghalaya": ["East Garo Hills", "East Jaintia Hills", "East Khasi Hills", "North Garo Hills", "Ri Bhoi", "South Garo Hills", "South West Garo Hills", "South West Khasi Hills", "West Garo Hills", "West Jaintia Hills", "West Khasi Hills"],
  "Mizoram": ["Aizawl", "Champhai", "Kolasib", "Lawngtlai", "Lunglei", "Mamit", "Saiha", "Serchhip"],
  "Nagaland": ["Chumukedima", "Dimapur", "Kiphire", "Kohima", "Longleng", "Mokokchung", "Mon", "Niuland", "Noklak", "Peren", "Phek", "Tuensang", "Wokha", "Zunheboto"],
  "Odisha": ["Angul", "Balangir", "Balasore", "Bargarh", "Bhadrak", "Boudh", "Cuttack", "Deogarh", "Dhenkanal", "Gajapati", "Ganjam", "Jagatsinghpur", "Jajpur", "Jharsuguda", "Kalahandi", "Kandhamal", "Kendrapara", "Kendujhar", "Khordha", "Koraput", "Malkangiri", "Mayurbhanj", "Nabarangpur", "Nayagarh", "Nuapada", "Puri", "Rayagada", "Sambalpur", "Subarnapur", "Sundargarh"],
  "Punjab": ["Amritsar", "Barnala", "Bathinda", "Faridkot", "Fatehgarh Sahib", "Fazilka", "Ferozepur", "Gurdaspur", "Hoshiarpur", "Jalandhar", "Kapurthala", "Ludhiana", "Mansa", "Moga", "Muktsar", "Pathankot", "Patiala", "Rupnagar", "Sahibzada Ajit Singh Nagar", "Sangrur", "Shahid Bhagat Singh Nagar", "Tarn Taran"],
  "Rajasthan": ["Ajmer", "Alwar", "Banswara", "Baran", "Barmer", "Bharatpur", "Bhilwara", "Bikaner", "Bundi", "Chittorgarh", "Churu", "Dausa", "Dholpur", "Dungarpur", "Hanumangarh", "Jaipur", "Jaisalmer", "Jalore", "Jhalawar", "Jhunjhunu", "Jodhpur", "Karauli", "Kota", "Nagaur", "Pali", "Pratapgarh", "Rajsamand", "Sawai Madhopur", "Sikar", "Sirohi", "Sri Ganganagar", "Tonk", "Udaipur"],
  "Sikkim": ["East Sikkim", "North Sikkim", "South Sikkim", "West Sikkim"],
  "Tamil Nadu": ["Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram", "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Tirupattur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar"],
  "Telangana": ["Adilabad", "Bhadradri Kothagudem", "Hyderabad", "Jagtial", "Jangaon", "Jayashankar Bhupalpally", "Jogulamba Gadwal", "Kamareddy", "Karimnagar", "Khammam", "Komaram Bheem Asifabad", "Mahabubabad", "Mahabubnagar", "Mancherial", "Medak", "Medchal-Malkajgiri", "Mulugu", "Nagarkurnool", "Nalgonda", "Narayanpet", "Nirmal", "Nizamabad", "Peddapalli", "Rajanna Sircilla", "Rangareddy", "Sangareddy", "Siddipet", "Suryapet", "Vikarabad", "Wanaparthy", "Warangal", "Hanamkonda", "Yadadri Bhuvanagiri"],
  "Tripura": ["Dhalai", "Gomati", "Khowai", "North Tripura", "Sepahijala", "South Tripura", "Unakoti", "West Tripura"],
  "Uttar Pradesh": ["Agra", "Aligarh", "Ambedkar Nagar", "Amethi", "Amroha", "Auraiya", "Ayodhya", "Azamgarh", "Baghpat", "Bahraich", "Ballia", "Balrampur", "Banda", "Barabanki", "Bareilly", "Basti", "Bhadohi", "Bijnor", "Budaun", "Bulandshahr", "Chandauli", "Chitrakoot", "Deoria", "Etah", "Etawah", "Farrukhabad", "Fatehpur", "Firozabad", "Gautam Buddha Nagar", "Ghaziabad", "Ghazipur", "Gonda", "Gorakhpur", "Hamirpur", "Hapur", "Hardoi", "Hathras", "Jalaun", "Jaunpur", "Jhansi", "Kannauj", "Kanpur Dehat", "Kanpur Nagar", "Kasganj", "Kaushambi", "Kheri", "Kushinagar", "Lalitpur", "Lucknow", "Maharajganj", "Mahoba", "Mainpuri", "Mathura", "Mau", "Meerut", "Mirzapur", "Moradabad", "Muzaffarnagar", "Pilibhit", "Pratapgarh", "Prayagraj", "Raebareli", "Rampur", "Saharanpur", "Sambhal", "Sant Kabir Nagar", "Shahjahanpur", "Shamli", "Shravasti", "Siddharthnagar", "Sitapur", "Sonbhadra", "Sultanpur", "Unnao", "Varanasi"],
  "Uttarakhand": ["Almora", "Bageshwar", "Chamoli", "Champawat", "Dehradun", "Haridwar", "Nainital", "Pauri Garhwal", "Pithoragarh", "Rudraprayag", "Tehri Garhwal", "Udham Singh Nagar", "Uttarkashi"],
  "West Bengal": ["Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur", "Darjeeling", "Hooghly", "Howrah", "Jalpaiguri", "Jhargram", "Kalimpong", "Kolkata", "Malda", "Murshidabad", "Nadia", "North 24 Parganas", "Paschim Bardhaman", "Paschim Medinipur", "Purba Bardhaman", "Purba Medinipur", "Purulia", "South 24 Parganas", "Uttar Dinajpur"],
  "Andaman and Nicobar Islands": ["Nicobar", "North and Middle Andaman", "South Andaman"],
  "Chandigarh": ["Chandigarh"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Dadra and Nagar Haveli", "Daman", "Diu"],
  "Delhi": ["Central Delhi", "East Delhi", "New Delhi", "North Delhi", "North East Delhi", "North West Delhi", "Shahdara", "South Delhi", "South East Delhi", "South West Delhi", "West Delhi"],
  "Jammu and Kashmir": ["Anantnag", "Bandipora", "Baramulla", "Budgam", "Doda", "Ganderbal", "Jammu", "Kathua", "Kishtwar", "Kulgam", "Kupwara", "Poonch", "Pulwama", "Rajouri", "Ramban", "Reasi", "Samba", "Shopian", "Srinagar", "Udhampur"],
  "Ladakh": ["Kargil", "Leh"],
  "Lakshadweep": ["Lakshadweep"],
  "Puducherry": ["Karaikal", "Mahe", "Puducherry", "Yanam"]
};

const GOV_CUSTOM_LOCATIONS_KEY = 'govCustomLocations_v1';
const GOV_LAST_SELECTION_KEY = 'govLastSelection_v1';

let geoData = {};
let govShipmentsCache = [];
let govMandalFilter = '';
let govShopFilter = '';
let govBroadcastChannel = null;

function loadCustomGovLocations() {
  try {
    const raw = localStorage.getItem(GOV_CUSTOM_LOCATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveCustomGovLocationsList(list) {
  try {
    localStorage.setItem(GOV_CUSTOM_LOCATIONS_KEY, JSON.stringify(list));
  } catch (e) {
    // Ignore storage quota errors
  }
  if (govBroadcastChannel) {
    try {
      govBroadcastChannel.postMessage({ type: 'gov-locations-updated' });
    } catch (e) {}
  }
}

function rebuildGeoData() {
  const customEntries = loadCustomGovLocations();
  if (typeof window !== 'undefined' && window.GOV_GEO_CATALOG && typeof window.GOV_GEO_CATALOG.buildFullGeoTree === 'function') {
    geoData = window.GOV_GEO_CATALOG.buildFullGeoTree(stateDistricts, customEntries);
    return;
  }

  // Fallback if catalog helper is absent
  const tree = {};
  Object.keys(stateDistricts).forEach((state) => {
    tree[state] = {};
    (stateDistricts[state] || []).forEach((dist) => {
      tree[state][dist] = {
        [`${dist} Urban Mandal`]: {
          [`${dist} Main`]: [`FPS-101 • ${dist} Main`, `FPS-102 • ${dist} East`]
        },
        [`${dist} Rural Mandal`]: {
          'Panchayat Center': [`FPS-201 • Rural North`, `FPS-202 • Rural South`]
        }
      };
    });
  });
  customEntries.forEach((entry) => {
    if (!entry || !entry.state || !entry.district || !entry.mandal || !entry.village || !entry.shop) return;
    if (!tree[entry.state]) tree[entry.state] = {};
    if (!tree[entry.state][entry.district]) tree[entry.state][entry.district] = {};
    if (!tree[entry.state][entry.district][entry.mandal]) tree[entry.state][entry.district][entry.mandal] = {};
    if (!tree[entry.state][entry.district][entry.mandal][entry.village]) {
      tree[entry.state][entry.district][entry.mandal][entry.village] = [];
    }
    const list = tree[entry.state][entry.district][entry.mandal][entry.village];
    if (entry.replaceShop) {
      const idx = list.indexOf(entry.replaceShop);
      if (idx !== -1) {
        list[idx] = entry.shop;
        return;
      }
    }
    if (!list.includes(entry.shop)) list.push(entry.shop);
  });
  geoData = tree;
}

rebuildGeoData();

function escapeGovHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function populateSelectOptions(selectEl, placeholder, items) {
  if (!selectEl) return;
  selectEl.innerHTML = '';
  const defaultOpt = document.createElement('option');
  defaultOpt.value = '';
  defaultOpt.textContent = placeholder;
  selectEl.appendChild(defaultOpt);

  items.forEach((item) => {
    const opt = document.createElement('option');
    if (typeof item === 'object' && item !== null) {
      opt.value = item.value;
      opt.textContent = item.label;
    } else {
      opt.value = item;
      opt.textContent = item;
    }
    selectEl.appendChild(opt);
  });
}

function getMandalShopsList(stateSel, distSel, mandalSel, villageFilter) {
  const mandalObj = geoData[stateSel] && geoData[stateSel][distSel] && geoData[stateSel][distSel][mandalSel];
  if (!mandalObj || typeof mandalObj !== 'object') return [];

  const entries = [];
  Object.keys(mandalObj).forEach((villageName) => {
    if (villageFilter && villageFilter !== '__ALL__' && villageName !== villageFilter) return;
    const shops = Array.isArray(mandalObj[villageName]) ? mandalObj[villageName] : [];
    shops.forEach((shopName) => {
      const fullValue = `${shopName} (${villageName}, ${mandalSel}, ${distSel})`;
      entries.push({
        shopName,
        villageName,
        mandalName: mandalSel,
        districtName: distSel,
        fullValue
      });
    });
  });
  return entries;
}

function countMandalTotals(mandalObj) {
  if (!mandalObj || typeof mandalObj !== 'object') return { villages: 0, shops: 0 };
  const villageNames = Object.keys(mandalObj);
  let shops = 0;
  villageNames.forEach((v) => {
    shops += Array.isArray(mandalObj[v]) ? mandalObj[v].length : 0;
  });
  return { villages: villageNames.length, shops };
}

function getShopShipmentStatus(shopEntry) {
  if (!Array.isArray(govShipmentsCache) || govShipmentsCache.length === 0) {
    return { cls: 'gov-status-ready', label: 'Ready for Dispatch' };
  }
  const shopLower = String(shopEntry.shopName || '').toLowerCase();
  const fullLower = String(shopEntry.fullValue || '').toLowerCase();
  const fpsMatch = shopLower.match(/fps-\d+/i);
  const fpsCode = fpsMatch ? fpsMatch[0].toLowerCase() : '';

  const matched = govShipmentsCache.find((s) => {
    const target = String(s.shop || '').toLowerCase();
    if (!target) return false;
    if (target === fullLower || target === shopLower) return true;
    if (fpsCode && target.includes(fpsCode) && target.includes(String(shopEntry.districtName || '').toLowerCase())) {
      return true;
    }
    return target.includes(shopLower) && target.includes(String(shopEntry.villageName || '').toLowerCase());
  });

  if (!matched) {
    return { cls: 'gov-status-ready', label: 'No Recent Dispatch' };
  }
  const statusText = String(matched.status || 'Dispatched');
  const isDelivered = /deliver|complete|receiv/i.test(statusText);
  return {
    cls: isDelivered ? 'gov-status-delivered' : 'gov-status-transit',
    label: `${statusText} • ${matched.total || 0} kg`
  };
}

function saveLastGovSelection() {
  const payload = {
    state: document.getElementById('gov-state')?.value || '',
    district: document.getElementById('gov-district')?.value || '',
    mandal: document.getElementById('gov-mandal')?.value || '',
    village: document.getElementById('gov-village')?.value || '',
    shop: document.getElementById('gov-shop')?.value || ''
  };
  try {
    localStorage.setItem(GOV_LAST_SELECTION_KEY, JSON.stringify(payload));
  } catch (e) {}
}

function restoreLastGovSelection() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(GOV_LAST_SELECTION_KEY) || 'null');
  } catch (e) {
    saved = null;
  }

  const stateEl = document.getElementById('gov-state');
  const distEl = document.getElementById('gov-district');
  const mandEl = document.getElementById('gov-mandal');
  const villageEl = document.getElementById('gov-village');
  const shopEl = document.getElementById('gov-shop');
  if (!stateEl) return;

  const targetState = (saved && saved.state && geoData[saved.state]) ? saved.state : 'Andhra Pradesh';
  if (geoData[targetState]) {
    stateEl.value = targetState;
    window.updateGovHierarchy('state', { skipSave: true });
  } else {
    window.updateGovHierarchy('init', { skipSave: true });
    return;
  }

  if (saved && saved.district && distEl && geoData[targetState][saved.district]) {
    distEl.value = saved.district;
    window.updateGovHierarchy('district', { skipSave: true });

    if (saved.mandal && mandEl && geoData[targetState][saved.district][saved.mandal]) {
      mandEl.value = saved.mandal;
      window.updateGovHierarchy('mandal', { skipSave: true });

      if (saved.village && villageEl && Array.from(villageEl.options).some(o => o.value === saved.village)) {
        villageEl.value = saved.village;
        window.updateGovHierarchy('village', { skipSave: true });
      }
      if (saved.shop && shopEl && Array.from(shopEl.options).some(o => o.value === saved.shop)) {
        shopEl.value = saved.shop;
        window.updateGovHierarchy('shop', { skipSave: true });
      }
    }
  }
}

function updateGovSelectedBanner() {
  const banner = document.getElementById('gov-selected-summary');
  if (!banner) return;

  const stateSel = document.getElementById('gov-state')?.value || '';
  const distSel = document.getElementById('gov-district')?.value || '';
  const mandalSel = document.getElementById('gov-mandal')?.value || '';
  const villageSel = document.getElementById('gov-village')?.value || '';
  const shopSel = document.getElementById('gov-shop')?.value || '';

  const parts = [];
  if (stateSel) parts.push(`<strong>${escapeGovHtml(stateSel)}</strong>`);
  if (distSel) parts.push(`<strong>${escapeGovHtml(distSel)} District</strong>`);
  if (mandalSel) parts.push(`<strong>${escapeGovHtml(mandalSel)} Mandal</strong>`);
  if (villageSel && villageSel !== '__ALL__') parts.push(`<strong>${escapeGovHtml(villageSel)} Village</strong>`);

  if (parts.length === 0) {
    banner.innerHTML = '<span>Select a <strong>State &rarr; District</strong> below to view all Mandals, Villages, and Ration Shops.</span>';
    return;
  }

  const crumbHtml = parts.join(' &rsaquo; ');
  const shopBadge = shopSel
    ? `<span class="gov-status-pill gov-status-delivered">Selected Shop: ${escapeGovHtml(shopSel)}</span>`
    : `<span class="gov-status-pill gov-status-ready">${mandalSel ? 'Pick or click a Shop below' : distSel ? 'Pick or click a Mandal below' : 'Pick a District below'}</span>`;
  banner.innerHTML = `<span>📍 ${crumbHtml}</span>${shopBadge}`;
}

function renderGovBrowserPanels() {
  const stateSel = document.getElementById('gov-state')?.value || '';
  const distSel = document.getElementById('gov-district')?.value || '';
  const mandalSel = document.getElementById('gov-mandal')?.value || '';
  const villageSel = document.getElementById('gov-village')?.value || '__ALL__';
  const shopSel = document.getElementById('gov-shop')?.value || '';

  const mandalsHeading = document.getElementById('gov-mandals-heading');
  const mandalSearchEl = document.getElementById('gov-mandal-search');
  const mandalsGrid = document.getElementById('gov-mandals-grid');
  const shopsPanel = document.getElementById('gov-shops-panel');
  const shopsHeading = document.getElementById('gov-shops-heading');
  const villagesPills = document.getElementById('gov-villages-pills');
  const shopsGrid = document.getElementById('gov-shops-grid');

  if (!mandalsGrid || !shopsPanel) return;

  if (!stateSel || !geoData[stateSel]) {
    if (mandalsHeading) mandalsHeading.textContent = '🏛️ Quick Select State to View Districts & Mandals';
    if (mandalSearchEl) mandalSearchEl.style.display = 'none';
    shopsPanel.style.display = 'none';
    const featured = ['Andhra Pradesh', 'Telangana', 'Tamil Nadu', 'Karnataka', 'Maharashtra', 'Kerala'];
    mandalsGrid.innerHTML = featured
      .filter((st) => geoData[st])
      .map((st) => `
        <button type="button" class="gov-mandal-card" data-quick-state="${escapeGovHtml(st)}">
          <span class="gov-mandal-name">${escapeGovHtml(st)}</span>
          <span class="gov-mandal-meta">${Object.keys(geoData[st]).length} Districts</span>
        </button>
      `).join('');
    mandalsGrid.querySelectorAll('[data-quick-state]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = btn.getAttribute('data-quick-state');
        const stateEl = document.getElementById('gov-state');
        if (stateEl && s) {
          stateEl.value = s;
          window.updateGovHierarchy('state');
        }
      });
    });
    return;
  }

  if (!distSel || !geoData[stateSel][distSel]) {
    const districts = Object.keys(geoData[stateSel]);
    if (mandalsHeading) mandalsHeading.textContent = `📍 All Districts in ${stateSel} (${districts.length}) — Select a District to View All Mandals`;
    if (mandalSearchEl) mandalSearchEl.style.display = 'none';
    shopsPanel.style.display = 'none';
    mandalsGrid.innerHTML = districts.map((d) => {
      const mandalCount = Object.keys(geoData[stateSel][d] || {}).length;
      return `
        <button type="button" class="gov-mandal-card" data-pick-district="${escapeGovHtml(d)}">
          <span class="gov-mandal-name">${escapeGovHtml(d)}</span>
          <span class="gov-mandal-meta">${mandalCount} Mandals</span>
        </button>
      `;
    }).join('');
    mandalsGrid.querySelectorAll('[data-pick-district]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = btn.getAttribute('data-pick-district');
        const distEl = document.getElementById('gov-district');
        if (distEl && d) {
          distEl.value = d;
          window.updateGovHierarchy('district');
        }
      });
    });
    return;
  }

  const allMandals = Object.keys(geoData[stateSel][distSel]);
  const filterText = String(govMandalFilter || '').trim().toLowerCase();
  const visibleMandals = filterText
    ? allMandals.filter((m) => m.toLowerCase().includes(filterText))
    : allMandals;

  if (mandalsHeading) {
    mandalsHeading.textContent = `🏛️ All Mandals in ${distSel} District (${visibleMandals.length} of ${allMandals.length})`;
  }
  if (mandalSearchEl) mandalSearchEl.style.display = 'inline-block';

  if (visibleMandals.length === 0) {
    mandalsGrid.innerHTML = '<div style="grid-column: 1 / -1; color: #64748b; padding: 0.75rem;">No mandals match your filter. Use "+ Add / Update Mandal or Shop" above to add a new one.</div>';
  } else {
    mandalsGrid.innerHTML = visibleMandals.map((m) => {
      const counts = countMandalTotals(geoData[stateSel][distSel][m]);
      const isActive = m === mandalSel ? ' active' : '';
      return `
        <button type="button" class="gov-mandal-card${isActive}" data-pick-mandal="${escapeGovHtml(m)}">
          <span class="gov-mandal-name">${escapeGovHtml(m)}</span>
          <span class="gov-mandal-meta">${counts.villages} Villages • ${counts.shops} FPS Shops</span>
        </button>
      `;
    }).join('');
    mandalsGrid.querySelectorAll('[data-pick-mandal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = btn.getAttribute('data-pick-mandal');
        const mandEl = document.getElementById('gov-mandal');
        if (mandEl && m) {
          mandEl.value = m;
          window.updateGovHierarchy('mandal');
        }
      });
    });
  }

  if (!mandalSel || !geoData[stateSel][distSel][mandalSel]) {
    shopsPanel.style.display = 'none';
    return;
  }

  shopsPanel.style.display = 'block';
  const mandalVillagesObj = geoData[stateSel][distSel][mandalSel];
  const villageNames = Object.keys(mandalVillagesObj);
  const allMandalShops = getMandalShopsList(stateSel, distSel, mandalSel, '__ALL__');

  const pillItems = [
    `<button type="button" class="gov-village-pill${(!villageSel || villageSel === '__ALL__') ? ' active' : ''}" data-pick-village="__ALL__">All Villages (${allMandalShops.length})</button>`
  ];
  villageNames.forEach((v) => {
    const vCount = Array.isArray(mandalVillagesObj[v]) ? mandalVillagesObj[v].length : 0;
    const isActive = villageSel === v ? ' active' : '';
    pillItems.push(`<button type="button" class="gov-village-pill${isActive}" data-pick-village="${escapeGovHtml(v)}">${escapeGovHtml(v)} (${vCount})</button>`);
  });
  villagesPills.innerHTML = pillItems.join('');
  villagesPills.querySelectorAll('[data-pick-village]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = btn.getAttribute('data-pick-village');
      const vEl = document.getElementById('gov-village');
      if (vEl && v) {
        vEl.value = v;
        window.updateGovHierarchy('village');
      }
    });
  });

  const scopedShops = getMandalShopsList(stateSel, distSel, mandalSel, villageSel);
  const shopSearchLower = String(govShopFilter || '').trim().toLowerCase();
  const visibleShops = shopSearchLower
    ? scopedShops.filter((entry) =>
        entry.shopName.toLowerCase().includes(shopSearchLower) ||
        entry.villageName.toLowerCase().includes(shopSearchLower)
      )
    : scopedShops;

  if (shopsHeading) {
    const scopeLabel = villageSel && villageSel !== '__ALL__' ? `${villageSel} Village, ${mandalSel}` : `${mandalSel} Mandal`;
    shopsHeading.textContent = `🏪 FPS Ration Shops in ${scopeLabel} (${visibleShops.length} Shops)`;
  }

  if (visibleShops.length === 0) {
    shopsGrid.innerHTML = '<div style="grid-column: 1 / -1; color: #64748b; padding: 0.75rem;">No FPS shops match this filter. Click "+ Add / Update Mandal or Shop" to add one.</div>';
    return;
  }

  shopsGrid.innerHTML = visibleShops.map((entry) => {
    const isSelected = shopSel === entry.fullValue;
    const status = getShopShipmentStatus(entry);
    return `
      <div class="gov-shop-card${isSelected ? ' active' : ''}" data-pick-shop="${escapeGovHtml(entry.fullValue)}" data-pick-shop-village="${escapeGovHtml(entry.villageName)}">
        <div>
          <div class="gov-shop-title">${escapeGovHtml(entry.shopName)}</div>
          <div class="gov-shop-sub">📍 ${escapeGovHtml(entry.villageName)} Village • ${escapeGovHtml(entry.mandalName)} Mandal</div>
        </div>
        <div class="gov-shop-footer">
          <span class="gov-status-pill ${status.cls}">${escapeGovHtml(status.label)}</span>
          <span style="font-size: 0.8rem; font-weight: 700; color: ${isSelected ? '#15803d' : '#2563eb'};">
            ${isSelected ? '✓ Selected' : 'Select Shop →'}
          </span>
        </div>
      </div>
    `;
  }).join('');

  shopsGrid.querySelectorAll('[data-pick-shop]').forEach((card) => {
    card.addEventListener('click', () => {
      const fullVal = card.getAttribute('data-pick-shop');
      const villageVal = card.getAttribute('data-pick-shop-village');
      const vEl = document.getElementById('gov-village');
      const sEl = document.getElementById('gov-shop');
      if (vEl && vEl.value === '__ALL__' && villageVal) {
        // Keep All Villages view or set selected shop directly if present in current options
      }
      if (sEl && fullVal) {
        sEl.value = fullVal;
        window.updateGovHierarchy('shop');
      }
    });
  });
}

async function syncGovLiveShipments() {
  const token = localStorage.getItem('govToken') || '';
  if (!token) return;
  try {
    const res = typeof window.smartPdsAuthFetch === 'function'
      ? await window.smartPdsAuthFetch('/api/gov/shipments', { headers: { 'Authorization': `Bearer ${token}` } })
      : await fetch(`${BACKEND_URL}/api/gov/shipments`, { headers: { 'Authorization': `Bearer ${token}` } });
    if (res && res.ok) {
      const list = await res.json();
      if (Array.isArray(list)) {
        govShipmentsCache = list.slice().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        renderGovBrowserPanels();
        updateGovSelectedBanner();
      }
    }
  } catch (e) {
    // Keep existing cached status if offline
  }
}

window.refreshGovGeoStatus = async function() {
  rebuildGeoData();
  await syncGovLiveShipments();
  if (typeof renderSupplyHistory === 'function') {
    await renderSupplyHistory();
  }
  renderGovBrowserPanels();
  updateGovSelectedBanner();
};

window.filterGovMandals = function(query) {
  govMandalFilter = query || '';
  renderGovBrowserPanels();
};

window.filterGovShops = function(query) {
  govShopFilter = query || '';
  renderGovBrowserPanels();
};

window.syncGovEditorDistricts = function() {
  const stateSel = document.getElementById('gov-edit-state')?.value || '';
  const distEl = document.getElementById('gov-edit-district');
  if (!distEl) return;
  const dists = stateSel && geoData[stateSel] ? Object.keys(geoData[stateSel]) : [];
  populateSelectOptions(distEl, 'Select District', dists);
  const currentDist = document.getElementById('gov-district')?.value || '';
  if (currentDist && dists.includes(currentDist)) {
    distEl.value = currentDist;
  }
  window.syncGovEditorShops();
};

window.syncGovEditorShops = function() {
  const stateSel = document.getElementById('gov-edit-state')?.value || '';
  const distSel = document.getElementById('gov-edit-district')?.value || '';
  const mandalVal = String(document.getElementById('gov-edit-mandal')?.value || '').trim();
  const existingSelect = document.getElementById('gov-edit-existing-shop');
  if (!existingSelect) return;

  const options = [];
  if (stateSel && distSel && mandalVal && geoData[stateSel]?.[distSel]?.[mandalVal]) {
    const shops = getMandalShopsList(stateSel, distSel, mandalVal, '__ALL__');
    shops.forEach((s) => {
      options.push({
        value: JSON.stringify({ village: s.villageName, shop: s.shopName }),
        label: `${s.shopName} (${s.villageName})`
      });
    });
  }
  populateSelectOptions(existingSelect, '+ Add New FPS Shop', options);
};

window.prefillGovEditShopName = function() {
  const raw = document.getElementById('gov-edit-existing-shop')?.value || '';
  if (!raw) return;
  try {
    const parsed = JSON.parse(raw);
    const vInput = document.getElementById('gov-edit-village');
    const sInput = document.getElementById('gov-edit-shop');
    if (vInput && parsed.village) vInput.value = parsed.village;
    if (sInput && parsed.shop) sInput.value = parsed.shop;
  } catch (e) {}
};

window.toggleGovLocationEditor = function(forceOpen) {
  const editor = document.getElementById('gov-location-editor');
  if (!editor) return;
  const isCurrentlyOpen = editor.style.display !== 'none';
  const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : !isCurrentlyOpen;
  editor.style.display = nextOpen ? 'block' : 'none';
  if (!nextOpen) return;

  const editState = document.getElementById('gov-edit-state');
  const states = Object.keys(geoData);
  populateSelectOptions(editState, 'Select State', states);
  const currentState = document.getElementById('gov-state')?.value || '';
  if (currentState && geoData[currentState]) {
    editState.value = currentState;
  }

  const editMandal = document.getElementById('gov-edit-mandal');
  const editVillage = document.getElementById('gov-edit-village');
  const editShop = document.getElementById('gov-edit-shop');
  const feedback = document.getElementById('gov-edit-feedback');
  if (editMandal) editMandal.value = document.getElementById('gov-mandal')?.value || '';
  const currentVillage = document.getElementById('gov-village')?.value || '';
  const currentShopVal = document.getElementById('gov-shop')?.value || '';
  let resolvedVillage = (currentVillage && currentVillage !== '__ALL__') ? currentVillage : '';
  if (!resolvedVillage && currentShopVal) {
    const match = currentShopVal.match(/\(([^,()]+),\s*[^,()]+,\s*[^()]+\)$/);
    if (match && match[1]) resolvedVillage = match[1].trim();
  }
  if (editVillage) editVillage.value = resolvedVillage;
  if (editShop) editShop.value = '';
  if (feedback) feedback.textContent = '';

  window.syncGovEditorDistricts();
};

window.saveCustomGovLocation = function() {
  const state = String(document.getElementById('gov-edit-state')?.value || '').trim();
  const district = String(document.getElementById('gov-edit-district')?.value || '').trim();
  const mandal = String(document.getElementById('gov-edit-mandal')?.value || '').trim();
  const village = String(document.getElementById('gov-edit-village')?.value || '').trim();
  const shop = String(document.getElementById('gov-edit-shop')?.value || '').trim();
  const existingRaw = document.getElementById('gov-edit-existing-shop')?.value || '';
  const feedback = document.getElementById('gov-edit-feedback');

  if (!state || !district || !mandal || !village || !shop) {
    if (feedback) {
      feedback.style.color = '#dc2626';
      feedback.textContent = 'Please fill State, District, Mandal, Village, and FPS Shop Name.';
    }
    return;
  }

  let replaceShop = '';
  let replaceVillage = '';
  if (existingRaw) {
    try {
      const parsed = JSON.parse(existingRaw);
      replaceShop = parsed.shop || '';
      replaceVillage = parsed.village || '';
    } catch (e) {}
  }

  const entries = loadCustomGovLocations().filter((item) => {
    if (!replaceShop) return true;
    return !(
      item.state === state &&
      item.district === district &&
      item.mandal === mandal &&
      item.village === replaceVillage &&
      item.shop === replaceShop
    );
  });

  entries.push({
    state,
    district,
    mandal,
    village,
    shop,
    replaceShop: replaceShop && replaceVillage === village ? replaceShop : '',
    updatedAt: new Date().toISOString()
  });

  saveCustomGovLocationsList(entries);
  rebuildGeoData();

  const stateEl = document.getElementById('gov-state');
  const distEl = document.getElementById('gov-district');
  const mandEl = document.getElementById('gov-mandal');
  const villageEl = document.getElementById('gov-village');
  const shopEl = document.getElementById('gov-shop');

  populateSelectOptions(stateEl, 'Select State', Object.keys(geoData));
  stateEl.value = state;
  window.updateGovHierarchy('state', { skipSave: true });
  distEl.value = district;
  window.updateGovHierarchy('district', { skipSave: true });
  mandEl.value = mandal;
  window.updateGovHierarchy('mandal', { skipSave: true });
  if (Array.from(villageEl.options).some(o => o.value === village)) {
    villageEl.value = village;
    window.updateGovHierarchy('village', { skipSave: true });
  }
  const targetFullValue = `${shop} (${village}, ${mandal}, ${district})`;
  if (Array.from(shopEl.options).some(o => o.value === targetFullValue)) {
    shopEl.value = targetFullValue;
  }
  window.updateGovHierarchy('shop');

  if (feedback) {
    feedback.style.color = '#0f766e';
    feedback.textContent = `Updated! Added "${shop}" in ${village}, ${mandal} (${district}).`;
  }
  window.syncGovEditorShops();
};

let govDashboardInitialized = false;

function initGovDashboard() {
  if (govDashboardInitialized) return;
  govDashboardInitialized = true;

  const token = localStorage.getItem('govToken') || '';
  if (!token) {
    window.location.href = 'gov-login.html';
    return;
  }

  // Populate States and hierarchy UI first so controls render immediately
  const stateSelect = document.getElementById('gov-state');
  populateSelectOptions(stateSelect, 'Select State', Object.keys(geoData));
  restoreLastGovSelection();

  if (typeof window.prewarmSmartPdsBackend === 'function') {
    window.prewarmSmartPdsBackend();
  }

  const verifyAuth = typeof window.smartPdsAuthFetch === 'function'
    ? window.smartPdsAuthFetch('/api/auth/me', { headers: { 'Authorization': `Bearer ${token}` } })
    : fetch(`${BACKEND_URL}/api/auth/me`, { headers: { 'Authorization': `Bearer ${token}` } });

  Promise.resolve(verifyAuth).then(res => {
    if (res && (res.status === 401 || res.status === 403)) {
      localStorage.removeItem('govLoggedIn');
      localStorage.removeItem('govToken');
      localStorage.removeItem('govUser');
      window.location.href = 'gov-login.html';
    }
  }).catch(() => {});

  syncGovLiveShipments();
  renderSupplyHistory();

  if (typeof BroadcastChannel !== 'undefined') {
    try {
      govBroadcastChannel = new BroadcastChannel('smart_pds_gov_sync');
      govBroadcastChannel.onmessage = (evt) => {
        if (evt && evt.data && evt.data.type === 'gov-locations-updated') {
          window.refreshGovGeoStatus();
        }
      };
    } catch (e) {}
  }

  window.addEventListener('storage', (evt) => {
    if (evt.key === GOV_CUSTOM_LOCATIONS_KEY) {
      window.refreshGovGeoStatus();
    }
  });

  if (typeof io !== 'undefined') {
    try {
      const govSocket = io(BACKEND_URL, { auth: { token } });
      govSocket.on('connect', () => {
        syncGovLiveShipments();
        renderSupplyHistory();
      });
      govSocket.on('shipment-updated', () => {
        syncGovLiveShipments();
        renderSupplyHistory();
      });
      govSocket.on('stock-update', () => {
        syncGovLiveShipments();
      });
    } catch (socketErr) {
      console.warn('Gov live socket unavailable:', socketErr);
    }
  }
}

window.updateGovHierarchy = function(level, options) {
  const opts = options || {};
  const stateDropdown = document.getElementById('gov-state');
  const distDropdown = document.getElementById('gov-district');
  const mandDropdown = document.getElementById('gov-mandal');
  const villageDropdown = document.getElementById('gov-village');
  const shopDropdown = document.getElementById('gov-shop');

  const stateSel = stateDropdown?.value || '';
  const distSel = distDropdown?.value || '';
  const mandalSel = mandDropdown?.value || '';

  if (level === 'state') {
    govMandalFilter = '';
    govShopFilter = '';
    const mandalSearch = document.getElementById('gov-mandal-search');
    if (mandalSearch) mandalSearch.value = '';
    const shopSearch = document.getElementById('gov-shop-search');
    if (shopSearch) shopSearch.value = '';

    populateSelectOptions(distDropdown, 'Select District', []);
    populateSelectOptions(mandDropdown, 'Select Mandal', []);
    populateSelectOptions(villageDropdown, 'Select Village', []);
    populateSelectOptions(shopDropdown, 'Select Shop', []);
    if (mandDropdown) mandDropdown.disabled = true;
    if (villageDropdown) villageDropdown.disabled = true;
    if (shopDropdown) shopDropdown.disabled = true;

    if (stateSel && geoData[stateSel]) {
      distDropdown.disabled = false;
      populateSelectOptions(distDropdown, 'Select District', Object.keys(geoData[stateSel]));
    } else if (distDropdown) {
      distDropdown.disabled = true;
    }
  } else if (level === 'district') {
    govMandalFilter = '';
    govShopFilter = '';
    const mandalSearch = document.getElementById('gov-mandal-search');
    if (mandalSearch) mandalSearch.value = '';
    const shopSearch = document.getElementById('gov-shop-search');
    if (shopSearch) shopSearch.value = '';

    populateSelectOptions(mandDropdown, 'Select Mandal', []);
    populateSelectOptions(villageDropdown, 'Select Village', []);
    populateSelectOptions(shopDropdown, 'Select Shop', []);
    if (villageDropdown) villageDropdown.disabled = true;
    if (shopDropdown) shopDropdown.disabled = true;

    if (stateSel && distSel && geoData[stateSel] && geoData[stateSel][distSel]) {
      mandDropdown.disabled = false;
      populateSelectOptions(mandDropdown, 'Select Mandal', Object.keys(geoData[stateSel][distSel]));
    } else if (mandDropdown) {
      mandDropdown.disabled = true;
    }
  } else if (level === 'mandal') {
    govShopFilter = '';
    const shopSearch = document.getElementById('gov-shop-search');
    if (shopSearch) shopSearch.value = '';

    populateSelectOptions(villageDropdown, 'Select Village', []);
    populateSelectOptions(shopDropdown, 'Select Shop', []);

    if (stateSel && distSel && mandalSel && geoData[stateSel]?.[distSel]?.[mandalSel]) {
      const villageNames = Object.keys(geoData[stateSel][distSel][mandalSel]);
      const villageOpts = [{ value: '__ALL__', label: `All Villages in ${mandalSel} (${villageNames.length})` }]
        .concat(villageNames.map(v => ({ value: v, label: v })));
      villageDropdown.disabled = false;
      populateSelectOptions(villageDropdown, 'Filter by Village', villageOpts);
      villageDropdown.value = '__ALL__';

      const allShops = getMandalShopsList(stateSel, distSel, mandalSel, '__ALL__');
      shopDropdown.disabled = false;
      populateSelectOptions(
        shopDropdown,
        `Select Shop (${allShops.length} Available)`,
        allShops.map((entry) => ({
          value: entry.fullValue,
          label: `${entry.shopName} — ${entry.villageName}`
        }))
      );
    } else {
      if (villageDropdown) villageDropdown.disabled = true;
      if (shopDropdown) shopDropdown.disabled = true;
    }
  } else if (level === 'village') {
    const villageSel = villageDropdown?.value || '__ALL__';
    populateSelectOptions(shopDropdown, 'Select Shop', []);

    if (stateSel && distSel && mandalSel && geoData[stateSel]?.[distSel]?.[mandalSel]) {
      const scopedShops = getMandalShopsList(stateSel, distSel, mandalSel, villageSel);
      shopDropdown.disabled = false;
      populateSelectOptions(
        shopDropdown,
        `Select Shop (${scopedShops.length} Available)`,
        scopedShops.map((entry) => ({
          value: entry.fullValue,
          label: `${entry.shopName} — ${entry.villageName}`
        }))
      );
    } else if (shopDropdown) {
      shopDropdown.disabled = true;
    }
  }

  if (!opts.skipSave) {
    saveLastGovSelection();
  }
  updateGovSelectedBanner();
  renderGovBrowserPanels();
};

const BACKEND_URL = typeof window.resolveSmartPdsBackendUrl === 'function'
  ? window.resolveSmartPdsBackendUrl()
  : (window.location && window.location.protocol === 'file:' ? 'http://localhost:5000' : (window.location && window.location.origin) || 'http://localhost:5000');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getGovAuthHeaders() {
  const token = localStorage.getItem('govToken') || '';
  return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
}

window.sendStockToDealer = async function() {
  const shop = document.getElementById('gov-shop').value;
  if (!shop) {
    alert("Please select a specific Village Shop to dispatch stock to.");
    return;
  }
  
  const rice = parseInt(document.getElementById('supply-rice').value, 10) || 0;
  const wheat = parseInt(document.getElementById('supply-wheat').value, 10) || 0;
  const sugar = parseInt(document.getElementById('supply-sugar').value, 10) || 0;
  const oil = parseInt(document.getElementById('supply-oil').value, 10) || 0;
  const dal = parseInt(document.getElementById('supply-dal').value, 10) || 0;
  const salt = parseInt(document.getElementById('supply-salt').value, 10) || 0;
  const soap = parseInt(document.getElementById('supply-soap').value, 10) || 0;
  
  if (rice + wheat + sugar + oil + dal + salt + soap === 0) {
    alert("Please enter at least one quantity greater than 0.");
    return;
  }

  try {
    const reqOpts = {
      method: 'POST',
      headers: getGovAuthHeaders(),
      body: JSON.stringify({ shop, rice, wheat, sugar, oil, dal, salt, soap })
    };
    const res = typeof window.smartPdsAuthFetch === 'function'
      ? await window.smartPdsAuthFetch('/api/gov/shipments', reqOpts)
      : await fetch(`${BACKEND_URL}/api/gov/shipments`, reqOpts);
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 || res.status === 403) {
      alert('Session expired. Please log in again.');
      localStorage.removeItem('govLoggedIn');
      localStorage.removeItem('govToken');
      window.location.href = 'gov-login.html';
      return;
    }
    if (!res.ok) {
      alert(data.error || 'Failed to dispatch shipment.');
      return;
    }

    alert(`Stock successfully dispatched to ${shop}! Waiting for Dealer to accept.`);
    document.querySelectorAll('.grid-form input[type="number"]').forEach(input => input.value = 0);
    await Promise.all([syncGovLiveShipments(), renderSupplyHistory()]);
  } catch (err) {
    console.error('Shipment dispatch failed:', err);
    alert('Unable to reach server to dispatch shipment.');
  }
};

async function renderSupplyHistory() {
  const tbody = document.getElementById('supply-history-body');
  if (!tbody) return;

  let history = [];
  try {
    const reqOpts = { headers: getGovAuthHeaders() };
    const res = typeof window.smartPdsAuthFetch === 'function'
      ? await window.smartPdsAuthFetch('/api/gov/shipments', reqOpts)
      : await fetch(`${BACKEND_URL}/api/gov/shipments`, reqOpts);
    if (res.status === 401 || res.status === 403) {
      localStorage.removeItem('govLoggedIn');
      localStorage.removeItem('govToken');
      localStorage.removeItem('govUser');
      window.location.href = 'gov-login.html';
      return;
    }
    if (res.ok) {
      history = await res.json();
    }
  } catch (err) {
    console.warn('Could not load supply history from server:', err);
  }

  history.sort((a, b) => Number(b.id) - Number(a.id));

  if (history.length === 0) {
    tbody.innerHTML = '<tr><td colspan="10" style="text-align: center; color: #94a3b8; padding: 2rem;">No supply history available.</td></tr>';
    return;
  }

  tbody.innerHTML = history.map(h => {
    const status = h.status || 'Processing';
    let badgeClass = 'badge-warning';
    let displayStatus = status;

    if (status === 'Delivered' || status === 'Accepted') {
      badgeClass = 'badge-success';
      displayStatus = 'Delivered';
    } else if (status === 'Processing') {
      badgeClass = 'badge-warning';
      displayStatus = 'Processing';
    }

    return `
      <tr>
        <td style="font-size: 0.85rem; color: #475569; white-space: nowrap;">${escapeHtml(h.date)}</td>
        <td style="font-weight: 600; color: #1e293b;">${escapeHtml(h.shop)}</td>
        <td style="font-weight: 500;">${Number(h.rice || 0)}</td>
        <td style="font-weight: 500;">${Number(h.wheat || 0)}</td>
        <td style="font-weight: 500;">${Number(h.sugar || 0)}</td>
        <td style="font-weight: 500;">${Number(h.oil || 0)}</td>
        <td style="font-weight: 500;">${Number(h.dal || 0)}</td>
        <td style="font-weight: 500;">${Number(h.salt || 0)}</td>
        <td style="font-weight: 500;">${Number(h.soap || 0)}</td>
        <td><span class="badge ${badgeClass}" style="padding: 4px 8px; border-radius: 6px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase;">${escapeHtml(displayStatus)}</span></td>
      </tr>
    `;
  }).join('');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGovDashboard);
} else {
  initGovDashboard();
}
