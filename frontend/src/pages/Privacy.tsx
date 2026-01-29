import { useNavigate } from 'react-router-dom';

export const Privacy = () => {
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

        <h1 className="text-3xl font-bold text-sport-navy mb-6">Informativa Privacy</h1>

        <div className="prose max-w-none text-gray-700 space-y-4">
          <p className="text-sm text-gray-500 mb-8">
            Informativa sul trattamento dei dati personali ai sensi del Regolamento UE 2016/679 (GDPR)
          </p>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">Titolare del Trattamento</h2>
            <p>
              Leonardo S.p.A., con sede in Piazza Monte Grappa 4, 00195 Roma, è il Titolare del
              trattamento dei dati personali raccolti attraverso la piattaforma Sport Network.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">Dati Personali Raccolti</h2>
            <p>La piattaforma raccoglie e tratta le seguenti categorie di dati personali:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Dati anagrafici: nome, cognome, email aziendale</li>
              <li>Dati di sede: luogo di lavoro</li>
              <li>Preferenze sportive: categorie di sport preferite</li>
              <li>Dati di iscrizione: eventi prenotati, pagamenti, partecipazioni</li>
              <li>Dati di navigazione: log di accesso, attività sulla piattaforma</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">Finalità del Trattamento</h2>
            <p>I dati personali sono trattati per le seguenti finalità:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Gestione delle iscrizioni agli eventi sportivi</li>
              <li>Elaborazione dei pagamenti e rimborsi</li>
              <li>Comunicazioni relative agli eventi (conferme, promemoria, aggiornamenti)</li>
              <li>Miglioramento dei servizi offerti attraverso analisi aggregate</li>
              <li>Adempimento di obblighi legali e fiscali</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">Base Giuridica</h2>
            <p>
              Il trattamento dei dati personali si basa sul consenso dell'interessato, sull'esecuzione
              del contratto di partecipazione agli eventi, e sull'adempimento di obblighi legali.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">Conservazione dei Dati</h2>
            <p>
              I dati personali saranno conservati per il tempo necessario al raggiungimento delle
              finalità per cui sono stati raccolti, e comunque non oltre 10 anni dalla cessazione
              del rapporto, salvo obblighi di legge più estesi.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">Diritti dell'Interessato</h2>
            <p>L'interessato ha diritto di:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Accedere ai propri dati personali</li>
              <li>Richiedere la rettifica di dati inesatti</li>
              <li>Richiedere la cancellazione dei dati (diritto all'oblio)</li>
              <li>Richiedere la limitazione del trattamento</li>
              <li>Opporsi al trattamento</li>
              <li>Richiedere la portabilità dei dati</li>
              <li>Revocare il consenso in qualsiasi momento</li>
              <li>Proporre reclamo all'Autorità Garante</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">Comunicazione e Diffusione</h2>
            <p>
              I dati personali potranno essere comunicati a fornitori di servizi (es. gestione pagamenti)
              e non saranno diffusi senza consenso esplicito.
            </p>
          </section>

          <div className="mt-12 pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              Per esercitare i propri diritti o per informazioni, contattare il Data Protection Officer:
              <a href="mailto:dpo@leonardo.com" className="text-sport-teal hover:underline ml-1">
                dpo@leonardo.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
