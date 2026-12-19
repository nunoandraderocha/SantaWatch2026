export const EVENTS = [
  { id: "horizon", at: "23:35", minute: 23 * 60 + 35, camera: "lighthouse", title: "Sinal detectado no horizonte", description: "Um contacto luminoso foi identificado a aproximar-se da costa.", alert: "CONTACTO DETECTADO", log: "Radar costeiro assinala um contacto luminoso no horizonte." },
  { id: "port", at: "23:43", minute: 23 * 60 + 43, camera: "port", title: "Verificação do Porto de Leixões", description: "Movimento não identificado sobre a zona portuária.", alert: "CONTACTO EM OBSERVAÇÃO", log: "PT-003 confirma movimento sobre o Porto de Leixões." },
  { id: "beach", at: "23:50", minute: 23 * 60 + 50, camera: "beach", title: "Sobrevoo da Praia de Matosinhos", description: "O contacto atravessa a linha costeira em direcção ao centro.", alert: "OBJECTO EM MOVIMENTO", log: "PT-002 regista passagem sobre a Praia de Matosinhos." },
  { id: "approach", at: "23:56", minute: 23 * 60 + 56, camera: "square", title: "Aproximação ao centro", description: "Trajectória confirmada em direcção à Praça Guilherme Pinto.", alert: "APROXIMAÇÃO AO CENTRO", log: "Trajectória acompanha a marginal em direcção ao centro." },
  { id: "arrival", at: "00:00", minute: 24 * 60, title: "Passagem pela Praça Guilherme Pinto", description: "Identificação visual positiva. A equipa confirma a presença do Pai Natal.", alert: "IDENTIFICAÇÃO POSITIVA", log: "PT-001 confirma visualmente o trenó. Feliz Natal, Matosinhos!", camera: "square" },
  { id: "departure", at: "00:07", minute: 24 * 60 + 7, camera: "beach", title: "Saída da área de monitorização", description: "O contacto afasta-se da costa. Operação concluída.", alert: "OPERAÇÃO CONCLUÍDA", log: "Contacto a afastar-se. Todas as unidades regressam a vigilância de rotina." }
];

export function getEventIndex(date) {
  const month = date.getMonth();
  const day = date.getDate();
  const hour = date.getHours();
  const minute = date.getMinutes();
  const current = hour * 60 + minute;
  if (month !== 11) return -1;
  if (day === 24 && hour === 23) {
    if (current < EVENTS[0].minute) return -1;
    let index = -1;
    EVENTS.forEach((event, i) => { if (event.minute < 24 * 60 && event.minute <= current) index = i; });
    return index;
  }
  if (day === 25 && hour === 0) {
    let index = 3;
    EVENTS.forEach((event, i) => { if (event.minute >= 24 * 60 && event.minute <= current + 24 * 60) index = i; });
    return index;
  }
  if (day === 25 && hour > 0) return 5;
  return -1;
}

export function getNextEvent(date) {
  const index = getEventIndex(date);
  if (index === -1) return EVENTS[0];
  return EVENTS[Math.min(index + 1, EVENTS.length - 1)];
}
