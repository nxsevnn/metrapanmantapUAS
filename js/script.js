console.log("SCRIPT AKTIF");

const LAT = -6.697847;
const LON = 106.935074;

let DATA = [];
let labels = [];

/* ===== UTIL ===== */
function parseTanggalCSV(t){
  const [d,m,y] = t.split("/");
  return `${y}-${m}-${d}`;
}

function formatTanggalIndo(t){
  return new Date(t).toLocaleDateString("id-ID",{
    weekday:"long", day:"numeric", month:"long", year:"numeric"
  });
}

/* ===== JAM REALTIME + BACKGROUND ===== */
function updateJam(){
  const now = new Date();

  document.getElementById("waktuRealtime").innerText =
    `WIB ${now.toLocaleTimeString("id-ID")} | UTC ${now.toUTCString().slice(17,25)}`;

  const h = now.getHours();
  document.body.className = "";
  if(h>=5 && h<10) document.body.classList.add("pagi");
  else if(h>=10 && h<16) document.body.classList.add("siang");
  else if(h>=16 && h<18) document.body.classList.add("senja");
  else document.body.classList.add("malam");
}
setInterval(updateJam,1000);
updateJam();

/* ===== TERBIT & TERBENAM ===== */
function updateSun(){

  if (typeof SunCalc === "undefined") {
    console.error("Library SunCalc gagal dimuat!");
    document.getElementById("sunrise").innerText = "--:--";
    document.getElementById("sunset").innerText = "--:--";
    return;
  }

  const t = SunCalc.getTimes(new Date(), LAT, LON);

  document.getElementById("sunrise").innerText =
    t.sunrise.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit"
    });

  document.getElementById("sunset").innerText =
    t.sunset.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit"
    });
}

updateSun();

/* ===== LOAD CSV ===== */
fetch("data/data_citeko.csv")
.then(r=>r.text())
.then(text=>{
  text = text.replace(/\ufeff/g,"");   // hapus BOM
  const rows = text.trim().split(/\r?\n/);
  const head = rows[0].split(";");

  DATA = rows.slice(1).map(r=>{
    const v = r.split(";");
    let o = {};
    head.forEach((h,i)=>o[h.trim()] = v[i]?.trim());
    o.date_std = parseTanggalCSV(o.datetime);
    return o;
  });

  labels = DATA.map(d=>d.date_std);

  datePicker.value = DATA[0].date_std;
  updateDashboard(DATA[0].date_std);
  buildCharts();
})
.catch(err=>{
  console.error(err);
  alert("CSV TIDAK TERBACA");
});

/* ===== UPDATE DASHBOARD ===== */
function updateDashboard(t){
  const d = DATA.find(x=>x.date_std===t);
  if(!d) return;

  const c = +d["Suhu udara (Celsius)"];

  tanggalLabel.innerText = formatTanggalIndo(t);

  tempC.innerText = c.toFixed(2)+" °C";
  tempAlt.innerText = `${(c*9/5+32).toFixed(1)} °F | ${(c*4/5).toFixed(1)} °R`;

  hum.innerText  = d["Kelembapan(%)"]+" %";
  pres.innerText = d["Tekanan (hPa)"]+" hPa";
  rain.innerText = d["Curah Hujan (mm)"]+" mm";
  sun.innerText  = d["Lama Penyinaran Matahari (jam)"]+" jam";
  o3.innerText   = (+d["ozone_concentration"]).toFixed(2)+" ppb";
  wind.innerText = d["wind_speed (knots)"]+" knots";
}
datePicker.onchange=e=>updateDashboard(e.target.value);

/* ===== GRAFIK ===== */
function buildCharts(){
  makeLine("chartTemp","Suhu (°C)",DATA.map(d=>+d["Suhu udara (Celsius)"]),"#ffcc00");
  makeLine("chartHum","Kelembapan (%)",DATA.map(d=>+d["Kelembapan(%)"]),"#4fc3f7");
  makeLine("chartPres","Tekanan (hPa)",DATA.map(d=>+d["Tekanan (hPa)"]),"#a5d6a7");
  makeBar ("chartRain","Curah Hujan (mm)",DATA.map(d=>+d["Curah Hujan (mm)"]),"#64b5f6");
  makeBar ("chartSun","Penyinaran (jam)",DATA.map(d=>+d["Lama Penyinaran Matahari (jam)"]),"#ffd54f");
  makeLine("chartO3","O₃ (ppb)",DATA.map(d=>+d["ozone_concentration"]),"#ce93d8");
}

function makeLine(id,label,data,color){
  new Chart(document.getElementById(id),{
    type:"line",
    data:{labels,datasets:[{label,data,borderColor:color,backgroundColor:color+"33",fill:true,tension:.35}]},
    options:{plugins:{legend:{labels:{color:"white"}}},scales:{x:{ticks:{color:"white"}},y:{ticks:{color:"white"}}}}
  });
}

function makeBar(id,label,data,color){
  new Chart(document.getElementById(id),{
    type:"bar",
    data:{labels,datasets:[{label,data,backgroundColor:color}]},
    options:{plugins:{legend:{labels:{color:"white"}}},scales:{x:{ticks:{color:"white"}},y:{ticks:{color:"white"}}}}
  });
}

/* =======================
   WEBGIS BANDUNG
======================= */
function bukaPeta(jenis) {
  if (jenis === 'lahan') {
    window.location.href = 'bandungg/qgis2web_1/11.html';
  } 
  else if (jenis === 'lereng') {
    window.location.href = 'bandungg/qgis2web_3/33.html';
  } 
  else if (jenis === 'tanah') {
    window.location.href = 'bandungg/qgis2web_2/22.html';
  }
}
