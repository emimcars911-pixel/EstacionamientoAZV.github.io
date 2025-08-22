// Obtener parámetro del URL
const params = new URLSearchParams(window.location.search);
const numBoleto = params.get('boleto');

let autoData = localStorage.getItem('auto_'+numBoleto);
if(!autoData) { alert("Boleto no encontrado"); }
else {
  autoData = JSON.parse(autoData);

  document.getElementById('placaAuto').textContent = autoData.placa;
  document.getElementById('numBoleto').textContent = autoData.boleto;
  document.getElementById('tipoPago').textContent = autoData.tipoPago;
  document.getElementById('horaEntrada').textContent = new Date(autoData.horaEntrada).toLocaleTimeString();
  document.getElementById('estado').textContent = autoData.estado;
  document.getElementById('tarifa').textContent = autoData.tarifa;
  document.getElementById('fotoAutoBoleto').src = autoData.foto;

  const tiempoSpan = document.getElementById('tiempo');
  let relojInterval;

  function actualizarTiempo(){
    if(autoData.estado==='Pendiente'){
      const ahora = new Date();
      const diff = ahora - new Date(autoData.horaEntrada);
      let tiempoMs = diff;
      if(autoData.tipoPago==='prepago'){
        const limite = 2*60*60*1000;
        const restante = limite-diff;
        tiempoMs = restante>0 ? restante : diff;
      }
      tiempoSpan.textContent = new Date(tiempoMs).toISOString().substr(11,8);
      tiempoSpan.classList.add('reloj','parpadeando');
    } else {
      tiempoSpan.textContent = new Date(autoData.tiempoFinal || (new Date()-new Date(autoData.horaEntrada))).toISOString().substr(11,8);
      tiempoSpan.classList.remove('parpadeando');
    }
  }

  actualizarTiempo();
  relojInterval = setInterval(actualizarTiempo,1000);
}
