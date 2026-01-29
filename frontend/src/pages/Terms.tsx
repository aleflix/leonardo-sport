import { useNavigate } from 'react-router-dom';

export const Terms = () => {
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

        <h1 className="text-3xl font-bold text-sport-navy mb-6">Regolamento Sport Network Leonardo</h1>

        <div className="prose max-w-none text-gray-700 space-y-4">
          <p className="text-sm text-gray-500 mb-8">Versione 1.0 - Aggiornato il 29 Gennaio 2026</p>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">1. Scopo e Ambito</h2>
            <p>
              Il presente regolamento disciplina l'utilizzo della piattaforma Sport Network Leonardo,
              destinata ai dipendenti e collaboratori di Leonardo S.p.A. per la partecipazione ad
              attività sportive e ricreative organizzate dall'azienda.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">2. Iscrizione agli Eventi</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>L'iscrizione agli eventi è riservata ai dipendenti Leonardo e loro ospiti autorizzati</li>
              <li>La partecipazione è soggetta alla disponibilità di posti</li>
              <li>L'iscrizione implica l'accettazione delle condizioni specifiche dell'evento</li>
              <li>Il pagamento deve essere effettuato al momento dell'iscrizione</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">3. Cancellazioni e Rimborsi</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Le cancellazioni devono essere effettuate almeno 48 ore prima dell'evento</li>
              <li>Il rimborso completo è garantito per cancellazioni tempestive</li>
              <li>Non sono previsti rimborsi per cancellazioni tardive o mancate presenze</li>
              <li>In caso di annullamento dell'evento da parte dell'organizzazione, verrà effettuato il rimborso completo</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">4. Comportamento e Sicurezza</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>I partecipanti devono mantenere un comportamento rispettoso verso gli altri</li>
              <li>È obbligatorio seguire le norme di sicurezza specifiche di ciascuna attività</li>
              <li>L'uso di attrezzature personali deve essere conforme agli standard di sicurezza</li>
              <li>È vietato presentarsi sotto l'influenza di alcool o sostanze</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">5. Responsabilità</h2>
            <p>
              Leonardo S.p.A. organizza le attività sportive con la massima attenzione alla sicurezza,
              ma i partecipanti sono consapevoli dei rischi intrinseci all'attività sportiva e
              partecipano volontariamente sotto la propria responsabilità. È richiesta la firma
              della liberatoria prima della partecipazione.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">6. Privacy e Dati Personali</h2>
            <p>
              I dati personali raccolti attraverso la piattaforma saranno trattati in conformità
              con il GDPR e l'informativa privacy di Leonardo S.p.A. I dati saranno utilizzati
              esclusivamente per la gestione delle attività sportive e non saranno ceduti a terzi
              senza consenso esplicito.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-sport-navy mb-4">7. Modifiche al Regolamento</h2>
            <p>
              Leonardo S.p.A. si riserva il diritto di modificare il presente regolamento in
              qualsiasi momento. Gli utenti saranno informati delle modifiche e dovranno accettare
              nuovamente i termini aggiornati per continuare a utilizzare la piattaforma.
            </p>
          </section>

          <div className="mt-12 pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              Per domande o chiarimenti sul presente regolamento, contattare:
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
