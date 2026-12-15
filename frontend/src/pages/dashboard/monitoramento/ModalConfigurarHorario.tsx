import React, { useState } from 'react';
import { dataLocalISO } from '../../../utils/formatters';
import { HorarioCooperado, salvarHorarioCooperado, removerHorarioCooperado } from '../../../api/monitoramentoApi';
import { useToast } from '../../../components/ToastContext';

interface Props {
  candidatoId: number;
  candidatoNome: string;
  horarioAtual: HorarioCooperado | null;
  /** Escala / turno da vaga, só para referência */
  escalaVaga?: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

const DIAS = [
  { valor: 1, rotulo: 'Seg' },
  { valor: 2, rotulo: 'Ter' },
  { valor: 3, rotulo: 'Qua' },
  { valor: 4, rotulo: 'Qui' },
  { valor: 5, rotulo: 'Sex' },
  { valor: 6, rotulo: 'Sáb' },
  { valor: 0, rotulo: 'Dom' },
];

const paraMin = (h: string) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(h);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/** Duração diária "9h" / "12h30" (saída antes da entrada = vira a noite). */
function duracaoTexto(ini: string, fim: string): string | null {
  const a = paraMin(ini);
  const b = paraMin(fim);
  if (a === null || b === null || a === b) return null;
  const d = b > a ? b - a : b + 1440 - a;
  const h = Math.floor(d / 60);
  const m = d % 60;
  return `${h}h${m ? String(m).padStart(2, '0') : ''}${b < a ? ' (vira a noite)' : ''}`;
}

export const ModalConfigurarHorario: React.FC<Props> = ({
  candidatoId,
  candidatoNome,
  horarioAtual,
  escalaVaga,
  onClose,
  onSuccess,
}) => {
  const { showToast } = useToast();
  const [horaInicio, setHoraInicio] = useState(horarioAtual?.horaInicio ?? '08:00');
  const [horaFim, setHoraFim] = useState(horarioAtual?.horaFim ?? '17:00');
  const [dias, setDias] = useState<number[]>(horarioAtual?.diasSemana ?? [1, 2, 3, 4, 5]);
  const [vigenciaInicio, setVigenciaInicio] = useState(horarioAtual?.vigenciaInicio ?? dataLocalISO());
  const [observacao, setObservacao] = useState(horarioAtual?.observacao ?? '');
  const [motivo, setMotivo] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  const duracao = duracaoTexto(horaInicio, horaFim);
  const alternarDia = (d: number) => setDias((atual) => (atual.includes(d) ? atual.filter((x) => x !== d) : [...atual, d]));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    if (paraMin(horaInicio) === null || paraMin(horaFim) === null) return setErro('Informe os horários de entrada e saída.');
    if (horaInicio === horaFim) return setErro('Entrada e saída não podem ser iguais.');
    if (!dias.length) return setErro('Selecione ao menos um dia da semana.');
    if (!vigenciaInicio) return setErro('Informe a data de início da vigência.');
    if (!motivo.trim()) return setErro('Informe obrigatoriamente o motivo (fica registrado na auditoria).');

    setSalvando(true);
    try {
      await salvarHorarioCooperado(candidatoId, {
        horaInicio,
        horaFim,
        diasSemana: dias,
        vigenciaInicio,
        observacao: observacao.trim() || undefined,
        motivo: motivo.trim(),
      });
      showToast('Horário do cooperado salvo com sucesso!', 'success');
      onSuccess();
      onClose();
    } catch (err: any) {
      setErro(err.message || 'Erro ao salvar o horário.');
    } finally {
      setSalvando(false);
    }
  };

  const handleRemover = async () => {
    if (!motivo.trim()) {
      setErro('Informe o motivo para remover o horário próprio.');
      return;
    }
    if (!window.confirm('Remover o horário próprio? O cooperado volta a seguir o horário da vaga / escala.')) return;
    setSalvando(true);
    try {
      await removerHorarioCooperado(candidatoId, motivo.trim());
      showToast('Horário próprio removido. Vale o horário da vaga / escala.', 'success');
      onSuccess();
      onClose();
    } catch (err: any) {
      setErro(err.message || 'Erro ao remover o horário.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="modal-overlay-custom" onClick={onClose}>
      <div className="modal-dialog-custom" onClick={(e) => e.stopPropagation()}>
        <div className="modal-dialog-header">
          <h3>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#b98500" strokeWidth="2.2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            Configurar Horário
          </h3>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Fechar">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-dialog-body">
            <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13, lineHeight: 1.6 }}>
              <div><strong>Cooperado:</strong> {candidatoNome}</div>
              {escalaVaga && <div><strong>Escala / turno da vaga:</strong> {escalaVaga}</div>}
              <div style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>
                Este horário vale no lugar do horário da vaga para apurar horas excedentes e faltas.
                Plantões lançados na Escala continuam tendo prioridade.
              </div>
            </div>

            {erro && (
              <div style={{ padding: '10px 14px', background: '#fee2e2', color: '#991b1b', borderRadius: 8, fontSize: 13 }}>
                {erro}
              </div>
            )}

            <div className="modal-form-row">
              <div className="modal-form-group">
                <label>Entrada *</label>
                <input type="time" value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} required />
              </div>
              <div className="modal-form-group">
                <label>Saída *</label>
                <input type="time" value={horaFim} onChange={(e) => setHoraFim(e.target.value)} required />
              </div>
            </div>
            {duracao && (
              <div style={{ fontSize: 12, color: '#64748b', marginTop: -6 }}>
                Jornada prevista: <strong>{duracao}</strong> por dia (intervalos seguem a regra da vaga).
              </div>
            )}

            <div className="modal-form-group">
              <label>Dias de trabalho *</label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {DIAS.map((d) => {
                  const ativo = dias.includes(d.valor);
                  return (
                    <button
                      key={d.valor}
                      type="button"
                      onClick={() => alternarDia(d.valor)}
                      aria-pressed={ativo}
                      style={{
                        minWidth: 46,
                        height: 32,
                        borderRadius: 16,
                        border: `1px solid ${ativo ? '#b98500' : '#cbd5e1'}`,
                        background: ativo ? '#b98500' : '#fff',
                        color: ativo ? '#fff' : '#475569',
                        fontWeight: 600,
                        fontSize: 12,
                        cursor: 'pointer',
                      }}
                    >
                      {d.rotulo}
                    </button>
                  );
                })}
              </div>
              <span style={{ fontSize: 12, color: '#64748b' }}>
                Jornada em dia não marcado fica sem horário previsto (extra/falta lançadas manualmente).
              </span>
            </div>

            <div className="modal-form-group">
              <label>Vale a partir de *</label>
              <input type="date" value={vigenciaInicio} onChange={(e) => setVigenciaInicio(e.target.value)} required />
            </div>

            <div className="modal-form-group">
              <label>Motivo / Justificativa * (Obrigatório para Auditoria)</label>
              <input
                type="text"
                placeholder="Ex: Acordo de horário com o cliente"
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
              />
            </div>

            <div className="modal-form-group">
              <label>Observação (Opcional)</label>
              <textarea rows={2} value={observacao} onChange={(e) => setObservacao(e.target.value)} />
            </div>

            {horarioAtual?.atualizadoPorNome && (
              <div style={{ fontSize: 12, color: '#94a3b8' }}>
                Última alteração por {horarioAtual.atualizadoPorNome}
              </div>
            )}
          </div>

          <div className="modal-dialog-footer">
            {horarioAtual && (
              <button
                type="button"
                className="btn-cancel"
                style={{ color: '#dc2626', marginRight: 'auto' }}
                onClick={handleRemover}
                disabled={salvando}
              >
                Remover horário próprio
              </button>
            )}
            <button type="button" className="btn-cancel" onClick={onClose} disabled={salvando}>
              Cancelar
            </button>
            <button type="submit" className="btn-save-ajuste" disabled={salvando}>
              {salvando ? 'Gravando...' : 'Salvar Horário'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalConfigurarHorario;
