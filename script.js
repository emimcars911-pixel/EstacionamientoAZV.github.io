const loginForm = document.getElementById('loginForm');
const loginSection = document.getElementById('loginSection');
const registerSection = document.getElementById('registerSection');
const autosActivosSection = document.getElementById('autosActivosSection');
const logoutBtn = document.getElementById('logoutBtn');

const usuarios = [
  {user:"admin", pass:"1234"},
  {user:"operador", pass:"abcd"}
];

loginForm.addEventListener('submit', function(e){
  e.preventDefault();
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const encontrado = usuarios.find(u => u.user===username && u.pass===password);
  if(encontrado){
    loginSection.style.display='none';
    registerSection.style.display='block';
    autosActivosSection.style.display='flex';
  } else { alert("Usuario o contraseña incorrectos"); }
});

logoutBtn.addEventListener('click', function(){
  registerSection.style.display='none';
  autosActivosSection.style.display='none';
  loginSection.style.display='block';
  loginForm.reset();
});

// REGISTRO DE AUTOS
let autosActivos=[];
const autoForm = document.getElementById('autoForm');
const listaAutos = document.getElementById('listaAutos');

function colorAleatorio(){
  const colores=["#2196f3","#4caf50","#ff9800","#9c27b0","#f44336"];
  return colores[Math.floor(Math.random()*colores.length)];
}

autoForm.addEventListener('submit', function(e){
  e.preventDefault();
  const placa = this.querySelector('input[placeholder="Placa"]').value;
  const boleto = this.querySelector('input[placeholder="Número de boleto"]').value;
  const tipoPago = document.getElementById('tipoPago').value;
  const fotoFile = document.getElementById('fotoAuto').files[0];
  const horaEntrada = new Date();
  const color = colorAleatorio();

  const reader = new FileReader();
  reader.onload=function(event){
    const fotoData=event.target.result;
    const nuevoAuto = {
      placa, boleto, tipoPago, horaEntrada,
      estado:'Pendiente', foto:fotoData, tarifa:0,
      relojActivo:true, colorBorde: color
    };

    autosActivos.push(nuevoAuto);
    localStorage.setItem('auto_'+boleto, JSON.stringify(nuevoAuto));
    mostrarAutos();
    autoForm.reset();

    window.open('boleto.html?boleto='+boleto,'_blank');
  };
  if(fotoFile) reader.readAsDataURL(fotoFile);
  else alert("Sube una foto del auto.");
});

function calcularTarifa(horaEntrada){
  const ahora=new Date();
  const diffHoras=(ahora-horaEntrada)/1000/60/60;
  let tarifa=20;
  if(diffHoras>2) tarifa+=Math.ceil(diffHoras-2)*15;
  return tarifa;
}

function formatoDigital(ms){
  let totalSeg=Math.floor(ms/1000);
  let horas=Math.floor(totalSeg/3600);
  let minutos=Math.floor((totalSeg%3600)/60);
  let segundos=totalSeg%60;
  return `${horas.toString().padStart(2,'0')}:${minutos.toString().padStart(2,'0')}:${segundos.toString().padStart(2,'0')}`;
}

function mostrarAutos(){
  listaAutos.innerHTML='';
  const ahora=new Date();
  autosActivos.forEach((auto,index)=>{
    const diff = ahora-auto.horaEntrada;
    const div = document.createElement('div');
    div.style.borderLeftColor = auto.colorBorde;

    let tipoPagoIcon = auto.tipoPago==='prepago'?'💰':'📄';
    let tiempoTexto='', tarifaTexto='';

    if(auto.estado==='Pendiente'){
      if(auto.tipoPago==='postpago'){
        auto.tarifa=calcularTarifa(auto.horaEntrada);
        let parpadeoClase = 'parpadeando';
        if(diff/1000 > 2*60*60){ div.classList.add('alerta'); }
        tiempoTexto=`Tiempo transcurrido: <span class="reloj ${parpadeoClase}">${formatoDigital(diff)}</span>`;
        tarifaTexto=`Tarifa actual: $${auto.tarifa}`;
      } else {
        const limite=2*60*60*1000;
        const restante=limite-diff;
        let parpadeoClase='parpadeando';
        if(restante>0){
          tiempoTexto=`Tiempo restante: <span class="reloj ${parpadeoClase}">${formatoDigital(restante)}</span>`;
          tarifaTexto="Tarifa fija: $20"; auto.tarifa=20;
        } else {
          tiempoTexto=`Tiempo restante: <span class="reloj ${parpadeoClase}">${formatoDigital(diff)}</span>`;
          tarifaTexto="Debe pagar adicional";
          div.classList.add('alerta');
        }
      }
    } else {
      tiempoTexto=`Tiempo final: <span class="reloj detener">${formatoDigital(auto.tiempoFinal)}</span>`;
      tarifaTexto=`Tarifa final: $${auto.tarifa}`;
    }

    let estadoIcon = auto.estado==="Pagado"?'✅':'⏳';

    div.innerHTML=`
      <p><b>Placa:</b> ${auto.placa}</p>
      <p><b>Boleto:</b> ${auto.boleto}</p>
      <p><b>Tipo pago:</b> <span class="tipoPagoIcon">${tipoPagoIcon}</span>${auto.tipoPago}</p>
      <p><b>Hora entrada:</b> ${auto.horaEntrada.toLocaleTimeString()}</p>
      <p><b>Estado:</b> ${estadoIcon} ${auto.estado}</p>
      <p>${tiempoTexto}</p>
      <p>${tarifaTexto}</p>
      <img src="${auto.foto}" width="100"><br>
      <button onclick="marcarSalida(${index})">Marcar salida</button>
      <button onclick="verQR('${auto.boleto}')">Ver QR</button>
    `;
    listaAutos.appendChild(div);
  });
}

function marcarSalida(index){
  const auto = autosActivos[index];
  auto.estado='Pagado';
  auto.tiempoFinal=new Date()-auto.horaEntrada;
  mostrarAutos();
}

// FUNCIONES QR
function verQR(numBoleto){
  const urlFijo = `${window.location.origin}/boleto.html?boleto=${numBoleto}`;
  QRCode.toCanvas(document.getElementById('qrModalCanvas'), urlFijo, function(error){
    if(error) console.error(error);
  });
  document.getElementById('qrModal').style.display='flex';
}

function cerrarQR(){
  document.getElementById('qrModal').style.display='none';
}
