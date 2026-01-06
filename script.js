// ---------------------------
// ค่า Emission Factor
// ---------------------------

const EF_FUEL = {
  diesel: 2.68,
  gasoline: 2.31,
  gasohol95: 2.20,
  gasohol91: 2.18,
  e85: 1.30,
  cng: 1.94,
  lpg: 1.65
};

const EF_STATIONARY = {
  lpg: 3.0,
  diesel: 2.68,
  fuel_oil: 3.15,
  natural_gas: 2.03
};

const EF_REFRIGERANT = {
  r22: 1810,
  r134a: 1430,
  r404a: 3922,
  r410a: 2088
};

const EF_ELECTRICITY = {
  grid: 0.5213,
  solar: 0.05,
  wind: 0.03,
  hybrid: 0.30
};

const EF_WASTEWATER = 0.7;
const EF_HUMAN_WASTEWATER = 0.0015; // kgCO2e/คน/วัน
const EF_STEAM = 80; // kgCO2e/ตัน

// Scope 3 EFs
const EF_S3 = {
  purchased_goods: 0.5,
  capital_goods: 0.3,
  fuel_energy: 0.1,
  upstream_transport: 0.12,
  waste_general: 1.0,
  waste_recycle: 0.2,
  waste_hazard: 2.5,
  business_flight: 0.18,
  business_car: 0.20,
  business_hotel: 30,
  commute_car: 0.20,
  commute_motorcycle: 0.08,
  commute_bus: 0.05,
  commute_bts: 0.03,
  commute_van: 0.15,
  leased_area: 50,
  downstream_transport: 0.12,
  processing: 200,
  use_electricity: 0.5213,
  eol_landfill: 1.5,
  eol_recycle: 0.2,
  eol_incinerate: 0.8,
  franchise_avg: 5000,
  investment: 0.0001
};

// เก็บข้อมูลรายเดือน
let monthlyRecords = [];
let currentScope = null;

// ---------------------------
// ฟังก์ชันแสดง/ซ่อน Scope
// ---------------------------
function showScope(scope) {
  // ซ่อนทุก section
  document.querySelectorAll('.scope-section').forEach(el => {
    el.classList.remove('active');
  });
  
  // ลบ active จากปุ่ม
  document.querySelectorAll('.scope-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  
  // แสดง section ที่เลือก
  const sectionId = scope + '-section';
  const section = document.getElementById(sectionId);
  if (section) {
    section.classList.add('active');
  }
  
  // เพิ่ม active ให้ปุ่มที่เลือก
  const activeBtn = document.querySelector(`.scope-btn.${scope}`);
  if (activeBtn) {
    activeBtn.classList.add('active');
  }
  
  currentScope = scope;
  
  // Scroll to section
  section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---------------------------
// ฟังก์ชันคำนวณแต่ละ Scope
// ---------------------------
function calculateScope(scope) {
  const monthInput = document.getElementById('monthInput').value;
  const yearInput = document.getElementById('yearInput').value;
  
  if (!monthInput || !yearInput) {
    alert('❌ กรุณาเลือกเดือนและปี');
    return;
  }

  const monthName = `${monthInput}/${yearInput}`;
  
  let scopeData = {
    month: monthName,
    scope: scope,
    scope1: 0,
    scope2: 0,
    scope3: 0,
    details: {},
    tracking: ''
  };

  if (scope === 'scope1') {
    // 1.1 ยานพาหนะ
    const fuelType = document.getElementById('s1_fuelType').value;
    const fuelAmount = parseFloat(document.getElementById('s1_fuelAmount').value) || 0;
    const fuel_emission = fuelAmount * (EF_FUEL[fuelType] || 0);

    // 1.2 เครื่องจักร
    const stationaryType = document.getElementById('s1_stationaryType').value;
    const stationaryAmount = parseFloat(document.getElementById('s1_stationaryAmount').value) || 0;
    const stationary_emission = stationaryAmount * (EF_STATIONARY[stationaryType] || 0);

    // 1.3 น้ำเสีย
    const wastewaterVolume = parseFloat(document.getElementById('s1_wastewaterVolume').value) || 0;
    const wastewater_emission = wastewaterVolume * EF_WASTEWATER;

    // 1.4 น้ำเสียบุคลากร
    const numEmployees = parseFloat(document.getElementById('s1_numEmployees').value) || 0;
    const workDays = parseFloat(document.getElementById('s1_workDays').value) || 0;
    const human_wastewater_emission = numEmployees * workDays * EF_HUMAN_WASTEWATER;

    // 1.5 สารทำความเย็น
    const refrigerantType = document.getElementById('s1_refrigerantType').value;
    const refrigerantAmount = parseFloat(document.getElementById('s1_refrigerantAmount').value) || 0;
    const refrigerant_emission = refrigerantAmount * (EF_REFRIGERANT[refrigerantType] || 0);

    scopeData.scope1 = fuel_emission + stationary_emission + wastewater_emission + human_wastewater_emission + refrigerant_emission;
    scopeData.details = {
      fuel: { type: fuelType, amount: fuelAmount, emission: fuel_emission },
      stationary: { type: stationaryType, amount: stationaryAmount, emission: stationary_emission },
      wastewater: { volume: wastewaterVolume, emission: wastewater_emission },
      humanWastewater: { employees: numEmployees, days: workDays, emission: human_wastewater_emission },
      refrigerant: { type: refrigerantType, amount: refrigerantAmount, emission: refrigerant_emission }
    };

  } else if (scope === 'scope2') {
    // 2.1 ไฟฟ้า
    const electricityAmount = parseFloat(document.getElementById('s2_electricityAmount').value) || 0;
    const electricitySource = document.getElementById('s2_electricitySource').value;
    const electricity_emission = electricityAmount * (EF_ELECTRICITY[electricitySource] || 0);

    // 2.2 ไอน้ำ
    const steamAmount = parseFloat(document.getElementById('s2_steamAmount').value) || 0;
    const steam_emission = steamAmount * EF_STEAM;

    scopeData.scope2 = electricity_emission + steam_emission;
    scopeData.details = {
      electricity: { amount: electricityAmount, source: electricitySource, emission: electricity_emission },
      steam: { amount: steamAmount, emission: steam_emission }
    };

  } else if (scope === 'scope3') {
    let total_s3 = 0;
    let details = {};

    // 3.1 Purchased Goods
    const s3_1 = parseFloat(document.getElementById('s3_1_amount').value) || 0;
    const s3_1_emission = s3_1 * EF_S3.purchased_goods;
    total_s3 += s3_1_emission;
    details['3.1_purchased_goods'] = { amount: s3_1, emission: s3_1_emission };

    // 3.2 Capital Goods
    const s3_2 = parseFloat(document.getElementById('s3_2_amount').value) || 0;
    const s3_2_emission = s3_2 * EF_S3.capital_goods;
    total_s3 += s3_2_emission;
    details['3.2_capital_goods'] = { amount: s3_2, emission: s3_2_emission };

    // 3.3 Fuel and Energy
    const s3_3 = parseFloat(document.getElementById('s3_3_amount').value) || 0;
    const s3_3_emission = s3_3 * EF_S3.fuel_energy;
    total_s3 += s3_3_emission;
    details['3.3_fuel_energy'] = { amount: s3_3, emission: s3_3_emission };

    // 3.4 Upstream Transportation
    const s3_4_distance = parseFloat(document.getElementById('s3_4_distance').value) || 0;
    const s3_4_weight = parseFloat(document.getElementById('s3_4_weight').value) || 0;
    const s3_4_emission = s3_4_distance * s3_4_weight * EF_S3.upstream_transport;
    total_s3 += s3_4_emission;
    details['3.4_upstream_transport'] = { distance: s3_4_distance, weight: s3_4_weight, emission: s3_4_emission };

    // 3.5 Waste
    const s3_5_general = parseFloat(document.getElementById('s3_5_general').value) || 0;
    const s3_5_recycle = parseFloat(document.getElementById('s3_5_recycle').value) || 0;
    const s3_5_hazard = parseFloat(document.getElementById('s3_5_hazard').value) || 0;
    const s3_5_emission = (s3_5_general * EF_S3.waste_general) + 
                          (s3_5_recycle * EF_S3.waste_recycle) + 
                          (s3_5_hazard * EF_S3.waste_hazard);
    total_s3 += s3_5_emission;
    details['3.5_waste'] = { general: s3_5_general, recycle: s3_5_recycle, hazard: s3_5_hazard, emission: s3_5_emission };

    // 3.6 Business Travel
    const s3_6_flight = parseFloat(document.getElementById('s3_6_flight').value) || 0;
    const s3_6_car = parseFloat(document.getElementById('s3_6_car').value) || 0;
    const s3_6_hotel = parseFloat(document.getElementById('s3_6_hotel').value) || 0;
    const s3_6_emission = (s3_6_flight * EF_S3.business_flight) + 
                          (s3_6_car * EF_S3.business_car) + 
                          (s3_6_hotel * EF_S3.business_hotel);
    total_s3 += s3_6_emission;
    details['3.6_business_travel'] = { flight: s3_6_flight, car: s3_6_car, hotel: s3_6_hotel, emission: s3_6_emission };

    // 3.7 Employee Commuting (มี Tracking)
    const s3_7_employees = parseFloat(document.getElementById('s3_7_employees').value) || 0;
    const s3_7_distance = parseFloat(document.getElementById('s3_7_avgDistance').value) || 0;
    const s3_7_days = parseFloat(document.getElementById('s3_7_workDays').value) || 0;
    const s3_7_mode = document.getElementById('s3_7_transportMode').value;
    const s3_7_tracking = document.getElementById('s3_7_tracking').value;
    
    let ef_commute = 0;
    switch(s3_7_mode) {
      case 'car': ef_commute = EF_S3.commute_car; break;
      case 'motorcycle': ef_commute = EF_S3.commute_motorcycle; break;
      case 'bus': ef_commute = EF_S3.commute_bus; break;
      case 'bts': ef_commute = EF_S3.commute_bts; break;
      case 'van': ef_commute = EF_S3.commute_van; break;
    }
    
    const s3_7_emission = s3_7_employees * s3_7_distance * s3_7_days * ef_commute;
    total_s3 += s3_7_emission;
    details['3.7_employee_commuting'] = { 
      employees: s3_7_employees, 
      distance: s3_7_distance, 
      days: s3_7_days, 
      mode: s3_7_mode,
      emission: s3_7_emission,
      tracking: s3_7_tracking
    };
    scopeData.tracking = s3_7_tracking; // เก็บ tracking ไว้ใน scopeData

    // 3.8 Upstream Leased Assets
    const s3_8 = parseFloat(document.getElementById('s3_8_area').value) || 0;
    const s3_8_emission = (s3_8 * EF_S3.leased_area) / 12; // แบ่งเป็นรายเดือน
    total_s3 += s3_8_emission;
    details['3.8_leased_assets'] = { area: s3_8, emission: s3_8_emission };

    // 3.9 Downstream Transportation
    const s3_9_distance = parseFloat(document.getElementById('s3_9_distance').value) || 0;
    const s3_9_weight = parseFloat(document.getElementById('s3_9_weight').value) || 0;
    const s3_9_emission = s3_9_distance * s3_9_weight * EF_S3.downstream_transport;
    total_s3 += s3_9_emission;
    details['3.9_downstream_transport'] = { distance: s3_9_distance, weight: s3_9_weight, emission: s3_9_emission };

    // 3.10 Processing
    const s3_10 = parseFloat(document.getElementById('s3_10_amount').value) || 0;
    const s3_10_emission = s3_10 * EF_S3.processing;
    total_s3 += s3_10_emission;
    details['3.10_processing'] = { amount: s3_10, emission: s3_10_emission };

    // 3.11 Use of Sold Products
    const s3_11_products = parseFloat(document.getElementById('s3_11_products').value) || 0;
    const s3_11_energy = parseFloat(document.getElementById('s3_11_energy').value) || 0;
    const s3_11_lifetime = parseFloat(document.getElementById('s3_11_lifetime').value) || 5;
    const s3_11_emission = (s3_11_products * s3_11_energy * s3_11_lifetime * EF_S3.use_electricity) / 12; // แบ่งรายเดือน
    total_s3 += s3_11_emission;
    details['3.11_use_products'] = { products: s3_11_products, energy: s3_11_energy, lifetime: s3_11_lifetime, emission: s3_11_emission };

    // 3.12 End-of-Life
    const s3_12_landfill = parseFloat(document.getElementById('s3_12_landfill').value) || 0;
    const s3_12_recycle = parseFloat(document.getElementById('s3_12_recycle').value) || 0;
    const s3_12_incinerate = parseFloat(document.getElementById('s3_12_incinerate').value) || 0;
    const s3_12_emission = (s3_12_landfill * EF_S3.eol_landfill) + 
                           (s3_12_recycle * EF_S3.eol_recycle) + 
                           (s3_12_incinerate * EF_S3.eol_incinerate);
    total_s3 += s3_12_emission;
    details['3.12_end_of_life'] = { landfill: s3_12_landfill, recycle: s3_12_recycle, incinerate: s3_12_incinerate, emission: s3_12_emission };

    // 3.13 Downstream Leased Assets
    const s3_13 = parseFloat(document.getElementById('s3_13_area').value) || 0;
    const s3_13_emission = (s3_13 * EF_S3.leased_area) / 12;
    total_s3 += s3_13_emission;
    details['3.13_downstream_leased'] = { area: s3_13, emission: s3_13_emission };

    // 3.14 Franchises
    const s3_14_branches = parseFloat(document.getElementById('s3_14_branches').value) || 0;
    const s3_14_avg = parseFloat(document.getElementById('s3_14_avgEmission').value) || 5000;
    const s3_14_emission = s3_14_branches * s3_14_avg;
    total_s3 += s3_14_emission;
    details['3.14_franchises'] = { branches: s3_14_branches, avgEmission: s3_14_avg, emission: s3_14_emission };

    // 3.15 Investments
    const s3_15 = parseFloat(document.getElementById('s3_15_amount').value) || 0;
    const s3_15_type = document.getElementById('s3_15_type').value;
    const s3_15_emission = s3_15 * EF_S3.investment;
    total_s3 += s3_15_emission;
    details['3.15_investments'] = { amount: s3_15, type: s3_15_type, emission: s3_15_emission };

    scopeData.scope3 = total_s3;
    scopeData.details = details;
  }

  scopeData.total = scopeData.scope1 + scopeData.scope2 + scopeData.scope3;

  // เช็คว่ามีข้อมูลเดือนนี้และ scope นี้แล้วหรือไม่
  const existingIndex = monthlyRecords.findIndex(r => r.month === monthName && r.scope === scope);
  
  if (existingIndex !== -1) {
    if (confirm(`มีข้อมูล ${monthName} - ${scope.toUpperCase()} อยู่แล้ว\nต้องการแทนที่ข้อมูลเดิมหรือไม่?`)) {
      monthlyRecords[existingIndex] = scopeData;
    } else {
      return;
    }
  } else {
    monthlyRecords.push(scopeData);
  }

  // เรียงข้อมูล
  monthlyRecords.sort((a, b) => {
    const [monthA, yearA] = a.month.split('/');
    const [monthB, yearB] = b.month.split('/');
    const dateA = yearA + monthA + (a.scope === 'scope1' ? '1' : a.scope === 'scope2' ? '2' : '3');
    const dateB = yearB + monthB + (b.scope === 'scope1' ? '1' : b.scope === 'scope2' ? '2' : '3');
    return dateA.localeCompare(dateB);
  });

  displayResults();
  alert(`✅ เพิ่มข้อมูล ${monthName} - ${scope.toUpperCase()} เรียบร้อยแล้ว`);
}

// ---------------------------
// ลบข้อมูล
// ---------------------------
function deleteRecord(index) {
  const record = monthlyRecords[index];
  if (confirm(`❓ ต้องการลบข้อมูล ${record.month} - ${record.scope.toUpperCase()} หรือไม่?`)) {
    monthlyRecords.splice(index, 1);
    displayResults();
    alert('✅ ลบข้อมูลเรียบร้อย');
  }
}

function clearAllData() {
  if (confirm('❓ ต้องการลบข้อมูลทั้งหมดหรือไม่?')) {
    monthlyRecords = [];
    displayResults();
    alert('✅ ลบข้อมูลทั้งหมดเรียบร้อย');
  }
}

// ---------------------------
// แสดงผลลัพธ์
// ---------------------------
function displayResults() {
  const outputEl = document.getElementById('output');
  
  if (monthlyRecords.length === 0) {
    outputEl.innerHTML = `
      <div style="text-align: center; padding: 40px; color: #999;">
        <div style="font-size: 48px; margin-bottom: 10px;">📊</div>
        <h3>ยังไม่มีข้อมูล</h3>
        <p>กรุณาเลือก Scope และกรอกข้อมูล แล้วกดปุ่ม "คำนวณ"</p>
      </div>
    `;
    return;
  }

  let html = `
    <div style="background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); margin-top: 30px;">
      <h3 style="color: #1976d2; margin-bottom: 20px;">📈 สรุปผลการคำนวณรายเดือน</h3>
      
      ${createSummaryTable()}
      ${createCharts()}
      
      <div style="text-align: center; margin-top: 30px;">
        <button onclick="clearAllData()" style="background: #f44336; color: white; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer; font-weight: bold; margin: 5px;">
          🗑️ ลบข้อมูลทั้งหมด
        </button>
        <button onclick="exportToCSV()" style="background: #2196F3; color: white; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer; font-weight: bold; margin: 5px;">
          💾 Export CSV
        </button>
      </div>
    </div>
  `;

  outputEl.innerHTML = html;
}

// ---------------------------
// สร้างตาราง
// ---------------------------
function createSummaryTable() {
  let html = `
    <div style="overflow-x: auto; margin: 20px 0;">
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <thead>
          <tr style="background: #f5f5f5;">
            <th style="border: 1px solid #ddd; padding: 10px; text-align: left;">เดือน</th>
            <th style="border: 1px solid #ddd; padding: 10px; text-align: center;">Scope</th>
            <th style="border: 1px solid #ddd; padding: 10px; text-align: right;">Scope 1 (kg)</th>
            <th style="border: 1px solid #ddd; padding: 10px; text-align: right;">Scope 2 (kg)</th>
            <th style="border: 1px solid #ddd; padding: 10px; text-align: right;">Scope 3 (kg)</th>
            <th style="border: 1px solid #ddd; padding: 10px; text-align: right;">รวม (kg)</th>
            <th style="border: 1px solid #ddd; padding: 10px; text-align: center;">จัดการ</th>
          </tr>
        </thead>
        <tbody>
  `;

  monthlyRecords.forEach((record, index) => {
    const scopeColor = record.scope === 'scope1' ? '#e3f2fd' : 
                       record.scope === 'scope2' ? '#fff3e0' : '#e8f5e9';
    const scopeLabel = record.scope === 'scope1' ? '🔴 S1' : 
                       record.scope === 'scope2' ? '🟡 S2' : '🟢 S3';
    
    html += `
      <tr style="background: ${scopeColor};">
        <td style="border: 1px solid #ddd; padding: 8px;"><strong>${record.month}</strong></td>
        <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${scopeLabel}</td>
        <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${record.scope1.toFixed(2)}</td>
        <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${record.scope2.toFixed(2)}</td>
        <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${record.scope3.toFixed(2)}</td>
        <td style="border: 1px solid #ddd; padding: 8px; text-align: right;"><strong>${record.total.toFixed(2)}</strong></td>
        <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">
          <button onclick="viewDetails(${index})" style="background: #2196F3; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; font-size: 11px; margin-right: 5px;">
            👁️ รายละเอียด
          </button>
          <button onclick="deleteRecord(${index})" style="background: #f44336; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; font-size: 11px;">
            🗑️ ลบ
          </button>
        </td>
      </tr>
    `;
  });

  // คำนวณรวม
  const totalScope1 = monthlyRecords.reduce((sum, r) => sum + r.scope1, 0);
  const totalScope2 = monthlyRecords.reduce((sum, r) => sum + r.scope2, 0);
  const totalScope3 = monthlyRecords.reduce((sum, r) => sum + r.scope3, 0);
  const grandTotal = totalScope1 + totalScope2 + totalScope3;

  html += `
        </tbody>
        <tfoot>
          <tr style="background: #fff9c4; font-weight: bold;">
            <td colspan="2" style="border: 1px solid #ddd; padding: 8px;">รวมทั้งหมด</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${totalScope1.toFixed(2)}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${totalScope2.toFixed(2)}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${totalScope3.toFixed(2)}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${grandTotal.toFixed(2)}</td>
            <td style="border: 1px solid #ddd; padding: 8px;"></td>
          </tr>
          <tr style="background: #e1f5fe;">
            <td colspan="2" style="border: 1px solid #ddd; padding: 8px;">รวมเป็น (ตัน CO2e)</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${(totalScope1/1000).toFixed(3)}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${(totalScope2/1000).toFixed(3)}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${(totalScope3/1000).toFixed(3)}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;"><strong>${(grandTotal/1000).toFixed(3)}</strong></td>
            <td style="border: 1px solid #ddd; padding: 8px;"></td>
          </tr>
        </tfoot>
      </table>
    </div>
  `;

  return html;
}

// ---------------------------
// สร้างกราฟแท่งเรียงข้างกัน
// ---------------------------
function createCharts() {
  if (monthlyRecords.length === 0) return '';

  // รวมข้อมูลตามเดือน
  const monthlyData = {};
  monthlyRecords.forEach(record => {
    if (!monthlyData[record.month]) {
      monthlyData[record.month] = { scope1: 0, scope2: 0, scope3: 0 };
    }
    monthlyData[record.month].scope1 += record.scope1;
    monthlyData[record.month].scope2 += record.scope2;
    monthlyData[record.month].scope3 += record.scope3;
  });

  const months = Object.keys(monthlyData);
  const maxValue = Math.max(...months.map(m => {
    const d = monthlyData[m];
    return Math.max(d.scope1, d.scope2, d.scope3);
  }));

  const chartHeight = 400;
  const barWidth = 20;
  const groupWidth = 70;
  const gap = 30;
  const totalWidth = months.length * (groupWidth + gap) + 100;

  let html = `
    <div style="margin: 30px 0;">
      <h4>📊 กราฟเปรียบเทียบการปล่อยก๊าซเรือนกระจกแยกตาม Scope</h4>
      <div style="background: white; padding: 20px; border-radius: 8px; border: 1px solid #e0e0e0; overflow-x: auto;">
        <svg width="${totalWidth}" height="${chartHeight + 80}" style="min-width: 100%;">
          
          <!-- Grid Lines -->
          ${[0, 0.25, 0.5, 0.75, 1].map(pct => `
            <line x1="50" y1="${20 + chartHeight * pct}" 
                  x2="${totalWidth - 20}" y2="${20 + chartHeight * pct}" 
                  stroke="#e0e0e0" stroke-width="1" stroke-dasharray="5,5"/>
            <text x="5" y="${20 + chartHeight * pct + 5}" 
                  font-size="12" fill="#666">
              ${(maxValue * (1 - pct)).toFixed(0)}
            </text>
          `).join('')}
          
          <!-- Axes -->
          <line x1="50" y1="20" x2="50" y2="${20 + chartHeight}" stroke="#333" stroke-width="2"/>
          <line x1="50" y1="${20 + chartHeight}" x2="${totalWidth - 20}" y2="${20 + chartHeight}" stroke="#333" stroke-width="2"/>
          
          <!-- Grouped Bars -->
          ${months.map((month, index) => {
            const groupX = 70 + index * (groupWidth + gap);
            const data = monthlyData[month];
            const maxHeight = chartHeight - 20;
            
            // คำนวณความสูงแต่ละ scope
            const height1 = (data.scope1 / maxValue) * maxHeight;
            const height2 = (data.scope2 / maxValue) * maxHeight;
            const height3 = (data.scope3 / maxValue) * maxHeight;
            
            const y1 = 20 + chartHeight - height1;
            const y2 = 20 + chartHeight - height2;
            const y3 = 20 + chartHeight - height3;
            
            return `
              <!-- Scope 1 (แท่งซ้าย - สีน้ำเงิน) -->
              <rect x="${groupX}" y="${y1}" width="${barWidth}" height="${height1}" 
                    fill="#2196F3" stroke="#fff" stroke-width="1" rx="2">
                <title>Scope 1: ${data.scope1.toFixed(2)} kgCO2e</title>
              </rect>
              ${data.scope1 > 0 ? `
                <text x="${groupX + barWidth/2}" y="${y1 - 5}" 
                      font-size="10" fill="#1976d2" text-anchor="middle" font-weight="bold">
                  ${data.scope1.toFixed(0)}
                </text>
              ` : ''}
              
              <!-- Scope 2 (แท่งกลาง - สีส้ม) -->
              <rect x="${groupX + barWidth + 3}" y="${y2}" width="${barWidth}" height="${height2}" 
                    fill="#FF9800" stroke="#fff" stroke-width="1" rx="2">
                <title>Scope 2: ${data.scope2.toFixed(2)} kgCO2e</title>
              </rect>
              ${data.scope2 > 0 ? `
                <text x="${groupX + barWidth + 3 + barWidth/2}" y="${y2 - 5}" 
                      font-size="10" fill="#F57C00" text-anchor="middle" font-weight="bold">
                  ${data.scope2.toFixed(0)}
                </text>
              ` : ''}
              
              <!-- Scope 3 (แท่งขวา - สีเขียว) -->
              <rect x="${groupX + (barWidth + 3) * 2}" y="${y3}" width="${barWidth}" height="${height3}" 
                    fill="#4CAF50" stroke="#fff" stroke-width="1" rx="2">
                <title>Scope 3: ${data.scope3.toFixed(2)} kgCO2e</title>
              </rect>
              ${data.scope3 > 0 ? `
                <text x="${groupX + (barWidth + 3) * 2 + barWidth/2}" y="${y3 - 5}" 
                      font-size="10" fill="#388E3C" text-anchor="middle" font-weight="bold">
                  ${data.scope3.toFixed(0)}
                </text>
              ` : ''}
              
              <!-- Month Label -->
              <text x="${groupX + groupWidth/2}" y="${20 + chartHeight + 20}" 
                    font-size="12" fill="#666" text-anchor="middle" font-weight="bold">
                ${month.split('/')[0]}
              </text>
              <text x="${groupX + groupWidth/2}" y="${20 + chartHeight + 35}" 
                    font-size="11" fill="#999" text-anchor="middle">
                ${month.split('/')[1]}
              </text>
              
              <!-- Group Total (ค่ารวมของเดือน) -->
              <text x="${groupX + groupWidth/2}" y="${10}" 
                    font-size="11" fill="#333" text-anchor="middle" font-weight="bold">
                รวม: ${(data.scope1 + data.scope2 + data.scope3).toFixed(0)}
              </text>
            `;
          }).join('')}
          
          <text x="10" y="15" font-size="12" font-weight="bold" fill="#666">kgCO2e</text>
        </svg>
        
        <!-- Legend -->
        <div style="margin-top: 20px; text-align: center; padding: 15px; background: #f9f9f9; border-radius: 8px;">
          <span style="display: inline-block; margin: 0 15px;">
            <span style="display: inline-block; width: 25px; height: 25px; background: #2196F3; margin-right: 8px; vertical-align: middle; border-radius: 3px;"></span>
            <strong>Scope 1</strong> (แท่งซ้าย)
          </span>
          <span style="display: inline-block; margin: 0 15px;">
            <span style="display: inline-block; width: 25px; height: 25px; background: #FF9800; margin-right: 8px; vertical-align: middle; border-radius: 3px;"></span>
            <strong>Scope 2</strong> (แท่งกลาง)
          </span>
          <span style="display: inline-block; margin: 0 15px;">
            <span style="display: inline-block; width: 25px; height: 25px; background: #4CAF50; margin-right: 8px; vertical-align: middle; border-radius: 3px;"></span>
            <strong>Scope 3</strong> (แท่งขวา)
          </span>
        </div>
        
        <!-- Summary Stats -->
        <div style="margin-top: 20px; display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px;">
          ${(() => {
            const totalS1 = months.reduce((sum, m) => sum + monthlyData[m].scope1, 0);
            const totalS2 = months.reduce((sum, m) => sum + monthlyData[m].scope2, 0);
            const totalS3 = months.reduce((sum, m) => sum + monthlyData[m].scope3, 0);
            const grandTotal = totalS1 + totalS2 + totalS3;
            
            return `
              <div style="background: #e3f2fd; padding: 15px; border-radius: 8px; text-align: center; border-left: 4px solid #2196F3;">
                <div style="font-size: 12px; color: #666; margin-bottom: 5px;">Scope 1 รวม</div>
                <div style="font-size: 20px; font-weight: bold; color: #1976d2;">${totalS1.toFixed(2)}</div>
                <div style="font-size: 11px; color: #666;">kgCO2e (${((totalS1/grandTotal)*100).toFixed(1)}%)</div>
              </div>
              <div style="background: #fff3e0; padding: 15px; border-radius: 8px; text-align: center; border-left: 4px solid #FF9800;">
                <div style="font-size: 12px; color: #666; margin-bottom: 5px;">Scope 2 รวม</div>
                <div style="font-size: 20px; font-weight: bold; color: #F57C00;">${totalS2.toFixed(2)}</div>
                <div style="font-size: 11px; color: #666;">kgCO2e (${((totalS2/grandTotal)*100).toFixed(1)}%)</div>
              </div>
              <div style="background: #e8f5e9; padding: 15px; border-radius: 8px; text-align: center; border-left: 4px solid #4CAF50;">
                <div style="font-size: 12px; color: #666; margin-bottom: 5px;">Scope 3 รวม</div>
                <div style="font-size: 20px; font-weight: bold; color: #388E3C;">${totalS3.toFixed(2)}</div>
                <div style="font-size: 11px; color: #666;">kgCO2e (${((totalS3/grandTotal)*100).toFixed(1)}%)</div>
              </div>
            `;
          })()}
        </div>
      </div>
    </div>
  `;

  return html;
}

// ---------------------------
// ดูรายละเอียด
// ---------------------------
function viewDetails(index) {
  const record = monthlyRecords[index];
  let detailsHTML = `
    <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;" onclick="closeDetails(event)">
      <div style="background: white; padding: 30px; border-radius: 12px; max-width: 800px; max-height: 90vh; overflow-y: auto; box-shadow: 0 10px 40px rgba(0,0,0,0.3);" onclick="event.stopPropagation()">
        <h3 style="margin-top: 0; color: #1976d2;">📋 รายละเอียด: ${record.month} - ${record.scope.toUpperCase()}</h3>
        
        <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 15px 0;">
          <strong>สรุปการปล่อย:</strong>

          Scope 1: ${record.scope1.toFixed(2)} kgCO2e

          Scope 2: ${record.scope2.toFixed(2)} kgCO2e

          Scope 3: ${record.scope3.toFixed(2)} kgCO2e

          <strong>รวม: ${record.total.toFixed(2)} kgCO2e (${(record.total/1000).toFixed(3)} ตัน)</strong>
        </div>
  `;

  // แสดงรายละเอียดตาม Scope
  if (record.scope === 'scope1') {
    const d = record.details;
    detailsHTML += `
      <h4>🔴 Scope 1 - รายละเอียด</h4>
      <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin: 10px 0;">
        <tr>
          <td style="border: 1px solid #ddd; padding: 8px;"><strong>1. ยานพาหนะ (${d.fuel.type})</strong></td>
          <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${d.fuel.amount.toFixed(2)} ลิตร</td>
          <td style="border: 1px solid #ddd; padding: 8px; text-align: right;"><strong>${d.fuel.emission.toFixed(2)} kg</strong></td>
        </tr>
        <tr>
          <td style="border: 1px solid #ddd; padding: 8px;"><strong>2. เครื่องจักร (${d.stationary.type})</strong></td>
          <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${d.stationary.amount.toFixed(2)} กก./ลิตร</td>
          <td style="border: 1px solid #ddd; padding: 8px; text-align: right;"><strong>${d.stationary.emission.toFixed(2)} kg</strong></td>
        </tr>
        <tr>
          <td style="border: 1px solid #ddd; padding: 8px;"><strong>3. น้ำเสีย</strong></td>
          <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${d.wastewater.volume.toFixed(2)} ลบ.ม.</td>
          <td style="border: 1px solid #ddd; padding: 8px; text-align: right;"><strong>${d.wastewater.emission.toFixed(2)} kg</strong></td>
        </tr>
        <tr>
          <td style="border: 1px solid #ddd; padding: 8px;"><strong>4. น้ำเสียบุคลากร</strong></td>
          <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${d.humanWastewater.employees} คน × ${d.humanWastewater.days} วัน</td>
          <td style="border: 1px solid #ddd; padding: 8px; text-align: right;"><strong>${d.humanWastewater.emission.toFixed(2)} kg</strong></td>
        </tr>
        <tr>
          <td style="border: 1px solid #ddd; padding: 8px;"><strong>5. สารทำความเย็น (${d.refrigerant.type})</strong></td>
          <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${d.refrigerant.amount.toFixed(2)} กก.</td>
          <td style="border: 1px solid #ddd; padding: 8px; text-align: right;"><strong>${d.refrigerant.emission.toFixed(2)} kg</strong></td>
        </tr>
      </table>
    `;
  } else if (record.scope === 'scope2') {
    const d = record.details;
    detailsHTML += `
      <h4>🟡 Scope 2 - รายละเอียด</h4>
      <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin: 10px 0;">
        <tr>
          <td style="border: 1px solid #ddd; padding: 8px;"><strong>1. ไฟฟ้า (${d.electricity.source})</strong></td>
          <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${d.electricity.amount.toFixed(2)} kWh</td>
          <td style="border: 1px solid #ddd; padding: 8px; text-align: right;"><strong>${d.electricity.emission.toFixed(2)} kg</strong></td>
        </tr>
        <tr>
          <td style="border: 1px solid #ddd; padding: 8px;"><strong>2. ไอน้ำ</strong></td>
          <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${d.steam.amount.toFixed(2)} ตัน/GJ</td>
          <td style="border: 1px solid #ddd; padding: 8px; text-align: right;"><strong>${d.steam.emission.toFixed(2)} kg</strong></td>
        </tr>
      </table>
    `;
  } else if (record.scope === 'scope3') {
    detailsHTML += `<h4>🟢 Scope 3 - รายละเอียด (15 หมวด)</h4>`;
    detailsHTML += `<table style="width: 100%; border-collapse: collapse; font-size: 13px; margin: 10px 0;">`;
    
    Object.keys(record.details).forEach(key => {
      const item = record.details[key];
      const categoryName = key.replace(/_/g, ' ').replace(/^\d+\./, '').toUpperCase();
      
      detailsHTML += `
        <tr>
          <td style="border: 1px solid #ddd; padding: 8px;"><strong>${categoryName}</strong></td>
          <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${JSON.stringify(item).substring(0, 50)}...</td>
          <td style="border: 1px solid #ddd; padding: 8px; text-align: right;"><strong>${item.emission.toFixed(2)} kg</strong></td>
        </tr>
      `;
    });
    
    detailsHTML += `</table>`;
    
    // แสดง Tracking ถ้ามี
    if (record.tracking) {
      detailsHTML += `
        <div style="background: #fff9c4; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #fbc02d;">
          <h4 style="color: #f57f17; margin-top: 0;">📝 ข้อมูล Tracking (การเดินทางของบุคลากร)</h4>
          <pre style="white-space: pre-wrap; font-size: 12px; font-family: inherit; margin: 0;">${record.tracking}</pre>
        </div>
      `;
    }
  }

  detailsHTML += `
        <div style="text-align: center; margin-top: 20px;">
          <button onclick="closeDetails()" style="background: #2196F3; color: white; border: none; padding: 10px 30px; border-radius: 6px; cursor: pointer; font-weight: bold;">
            ✖️ ปิด
          </button>
        </div>
      </div>
    </div>
  `;

  const modal = document.createElement('div');
  modal.id = 'detailsModal';
  modal.innerHTML = detailsHTML;
  document.body.appendChild(modal);
}

function closeDetails(event) {
  if (event) event.stopPropagation();
  const modal = document.getElementById('detailsModal');
  if (modal) {
    modal.remove();
  }
}

// ---------------------------
// Export CSV
// ---------------------------
function exportToCSV() {
  if (monthlyRecords.length === 0) {
    alert('❌ ไม่มีข้อมูลให้ Export');
    return;
  }

  let csv = '\ufeffเดือน,Scope,Scope 1 (kg),Scope 2 (kg),Scope 3 (kg),รวม (kg)\n';
  
  monthlyRecords.forEach(record => {
    csv += `${record.month},${record.scope.toUpperCase()},${record.scope1.toFixed(2)},${record.scope2.toFixed(2)},${record.scope3.toFixed(2)},${record.total.toFixed(2)}\n`;
  });

  const totalScope1 = monthlyRecords.reduce((sum, r) => sum + r.scope1, 0);
  const totalScope2 = monthlyRecords.reduce((sum, r) => sum + r.scope2, 0);
  const totalScope3 = monthlyRecords.reduce((sum, r) => sum + r.scope3, 0);
  const grandTotal = totalScope1 + totalScope2 + totalScope3;

  csv += `\nรวมทั้งหมด,,${totalScope1.toFixed(2)},${totalScope2.toFixed(2)},${totalScope3.toFixed(2)},${grandTotal.toFixed(2)}\n`;

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `GHG_Tracking_${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
  
  alert('✅ Export ข้อมูลเรียบร้อย');
}

// ---------------------------
// Event Listeners
// ---------------------------
document.addEventListener('DOMContentLoaded', function() {
  console.log('✅ ระบบพร้อมใช้งาน');

  // สร้าง dropdown เดือน
  const monthSelect = document.getElementById('monthInput');
  const months = [
    '01-ม.ค.', '02-ก.พ.', '03-มี.ค.', '04-เม.ย.', '05-พ.ค.', '06-มิ.ย.', 
    '07-ก.ค.', '08-ส.ค.', '09-ก.ย.', '10-ต.ค.', '11-พ.ย.', '12-ธ.ค.'
  ];
  
  months.forEach(month => {
    const option = document.createElement('option');
    option.value = month;
    option.textContent = month;
    monthSelect.appendChild(option);
  });

  // สร้าง dropdown ปี
  const yearSelect = document.getElementById('yearInput');
  const currentYear = new Date().getFullYear() + 543;
  for (let year = currentYear - 5; year <= currentYear + 1; year++) {
    const option = document.createElement('option');
    option.value = year;
    option.textContent = year;
    if (year === currentYear) option.selected = true;
    yearSelect.appendChild(option);
  }

  displayResults();
});