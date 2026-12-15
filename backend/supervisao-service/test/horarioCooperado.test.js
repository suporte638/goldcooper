import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarJornadas, apurarJornada, horarioCooperadoNoDia } from '../src/repositories/apuracaoJornadas.js';
import { validarHorario } from '../src/repositories/horarioCooperadoRepository.js';

const b = (tipo, ts) => ({ candidato_id: 1, alocacao_id: 10, vaga_id: 5, tipo_evento: tipo, timestamp_dispositivo: ts, data_referencia: ts.slice(0, 10) });
const h = (min) => min / 60;
// 2026-12-14 = segunda-feira; 2026-12-13 = domingo
const SEG_A_SEX = { horaInicio: '08:00', horaFim: '17:00', diasSemana: [1, 2, 3, 4, 5], vigenciaInicio: '2026-12-01' };
const jornada = (ini, fim) => montarJornadas([b('jornada_inicio', ini), b('jornada_fim', fim)]).jornadas[0];

test('horário do cooperado no dia: dia útil, folga e antes da vigência', () => {
  assert.deepEqual(horarioCooperadoNoDia(SEG_A_SEX, '2026-12-14'), { inicio: 480, duracao: 540 });
  assert.equal(horarioCooperadoNoDia(SEG_A_SEX, '2026-12-13'), 'folga');
  assert.equal(horarioCooperadoNoDia(SEG_A_SEX, '2026-11-30'), null);
  assert.equal(horarioCooperadoNoDia(null, '2026-12-14'), null);
});

test('horário noturno do cooperado vira a noite', () => {
  const r = horarioCooperadoNoDia({ horaInicio: '19:00', horaFim: '07:00', diasSemana: [0, 1, 2, 3, 4, 5, 6], vigenciaInicio: '2026-01-01' }, '2026-12-14');
  assert.deepEqual(r, { inicio: 1140, duracao: 720 });
});

test('horário do cooperado substitui o da vaga no previsto', () => {
  const j = jornada('2026-12-14 08:00:00', '2026-12-14 19:00:00');
  const vaga = { horario: '07:00 às 19:00' };
  assert.equal(h(apurarJornada(j, vaga, null).previsto), 12);
  const r = apurarJornada(j, vaga, null, undefined, SEG_A_SEX);
  assert.equal(h(r.previsto), 9);
  assert.equal(h(r.extra), 2);
});

test('escala lançada continua com prioridade sobre o horário do cooperado', () => {
  const j = jornada('2026-12-14 08:00:00', '2026-12-14 19:00:00');
  const esc = { data: '2026-12-14', hora_inicio: '07:00', duracao_minutos: 720 };
  assert.equal(h(apurarJornada(j, {}, esc, undefined, SEG_A_SEX).previsto), 12);
});

test('jornada em dia de folga do cooperado: sem previsto e com aviso', () => {
  const j = jornada('2026-12-13 08:00:00', '2026-12-13 12:00:00');
  const r = apurarJornada(j, { horario: '07:00 às 19:00' }, null, undefined, SEG_A_SEX);
  assert.equal(r.previsto, null);
  assert.equal(r.extra, 0);
  assert.equal(r.falta, 0);
  assert.ok(r.avisos.some((a) => a.tipo === 'fora_horario_cooperado'));
});

test('validação do horário', () => {
  const ok = validarHorario({ horaInicio: '08:00', horaFim: '17:00', diasSemana: [5, 1, 1], vigenciaInicio: '2026-12-15', motivo: 'Acordo com o cliente' });
  assert.deepEqual(ok.diasSemana, [1, 5]);
  assert.throws(() => validarHorario({ horaInicio: '25:00', horaFim: '17:00', diasSemana: [1], vigenciaInicio: '2026-12-15', motivo: 'x' }), /entrada/);
  assert.throws(() => validarHorario({ horaInicio: '08:00', horaFim: '17:00', diasSemana: [], vigenciaInicio: '2026-12-15', motivo: 'x' }), /dia da semana/);
  assert.throws(() => validarHorario({ horaInicio: '08:00', horaFim: '17:00', diasSemana: [1], vigenciaInicio: '2026-12-15', motivo: ' ' }), /motivo/);
});
