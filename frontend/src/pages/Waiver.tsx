import { useNavigate } from 'react-router-dom';

export const Waiver = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8">
        <button
          onClick={() => navigate(-1)}
          className="text-sport-teal hover:underline mb-6 flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Indietro
        </button>

        <h1 className="text-3xl font-bold text-sport-navy mb-6">Liberatoria di Responsabilità</h1>

        <div className="prose max-w-none text-gray-700 space-y-4">
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-8">
            <p className="text-sm font-semibold text-yellow-800">
              ATTENZIONE: Leggere attentamente prima di partecipare alle attività sportive
            </p>
          </div>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">Dichiarazione del Partecipante</h2>
            <p>Il sottoscritto partecipante dichiara:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Di partecipare volontariamente all'attività sportiva organizzata da Leonardo S.p.A.</li>
              <li>Di essere in buone condizioni di salute fisica e mentale</li>
              <li>Di non avere controindicazioni mediche alla pratica dell'attività sportiva scelta</li>
              <li>Di possedere un'adeguata preparazione fisica per l'attività</li>
              <li>Di essere a conoscenza dei rischi connessi alla pratica sportiva</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">Assunzione di Responsabilità</h2>
            <p>
              Il partecipante è consapevole che la pratica di attività sportive comporta rischi
              intrinseci, inclusi ma non limitati a:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Infortuni fisici di varia entità</li>
              <li>Danni alle proprietà personali</li>
              <li>Eventi imprevedibili legati alle condizioni ambientali</li>
            </ul>
            <p className="mt-4">
              Partecipando all'evento, il sottoscritto si assume la piena responsabilità per
              eventuali danni o infortuni che potrebbero verificarsi durante l'attività.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">Esonero di Responsabilità</h2>
            <p>
              Il partecipante esonera Leonardo S.p.A., i suoi dipendenti, collaboratori e Sport
              Champions da ogni responsabilità per:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Infortuni personali subiti durante l'attività</li>
              <li>Danni o perdita di beni personali</li>
              <li>Eventuali conseguenze derivanti dalla partecipazione all'evento</li>
            </ul>
            <p className="mt-4 font-semibold">
              Salvo nei casi di dolo o colpa grave da parte degli organizzatori.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">Certificato Medico</h2>
            <p>
              Per alcune attività sportive potrebbe essere richiesto un certificato medico di
              idoneità alla pratica sportiva non agonistica. Il partecipante si impegna a fornire
              tale certificato quando richiesto.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">Assicurazione</h2>
            <p>
              Leonardo S.p.A. stipula una polizza assicurativa RCT (Responsabilità Civile verso Terzi)
              per le attività organizzate. Il partecipante è coperto durante lo svolgimento dell'evento
              nei limiti e alle condizioni previste dalla polizza.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">Diritto di Immagine</h2>
            <p>
              Il partecipante autorizza l'utilizzo di foto e video realizzati durante l'evento per
              scopi documentali, promozionali e di comunicazione interna, nel rispetto della privacy
              e della dignità personale.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">Accettazione</h2>
            <p className="font-semibold">
              La partecipazione all'evento implica l'accettazione integrale della presente liberatoria.
              Il timestamp di accettazione verrà registrato nel sistema.
            </p>
          </section>

          <div className="mt-12 pt-8 border-t border-gray-200 bg-red-50 p-6 rounded-lg">
            <p className="text-sm font-semibold text-red-800 mb-2">
              IMPORTANTE - Minori di Età
            </p>
            <p className="text-sm text-red-700">
              Per i partecipanti minorenni, è necessaria l'accettazione da parte di un genitore
              o tutore legale. Contattare sportnetwork_cc@leonardo.com per le modalità.
            </p>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              Per domande sulla liberatoria, contattare:
              <a href="mailto:sportnetwork_cc@leonardo.com" className="text-sport-teal hover:underline ml-1">
                sportnetwork_cc@leonardo.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
