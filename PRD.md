# Product Requirements Document (PRD) - Leonardo Sport Community (SportNetwork)

## 1. Visione del Progetto
Realizzare una piattaforma unica per la gestione della community "SportNetwork" dei dipendenti e collaboratori di Leonardo, facilitando l'iscrizione a eventi sportivi, la gestione dei profili e il coordinamento amministrativo.

## 2. Obiettivi
- Implementare un sistema di iscrizione e pagamento semplice e sicuro.
- Fornire un'esperienza "app-like" tramite Progressive Web App (PWA).
- Automatizzare la gestione di eventi e partecipanti per gli amministratori.
- Garantire scalabilità e sicurezza in linea con gli standard aziendali.

## 3. Utenti e Ruoli
- **Utente Dipendente/Collaboratore**: Può visualizzare eventi, iscriversi, pagare, gestire il proprio profilo.
- **Sport Champion / Editor**: Gestisce specifici eventi, gallerie fotografiche e aggiornamenti.
- **Amministratore (Backoffice)**: Gestione totale utenti, categorie, eventi e reportistica.

## 4. Requisiti Funzionali

### 4.1 Frontend Utente (Web + PWA)
- **Autenticazione**: Login, registrazione, recupero password, verifica email.
- **Home/Calendario**: Visualizzazione eventi per categoria/sede, ricerca testuale, filtri.
- **Scheda Evento**: Dettagli (titolo, foto, descrizione, costo, posti), galleria foto, aggiornamenti.
- **Iscrizioni**: Processo di iscrizione con integrazione Stripe (Apple Pay, Google Pay, ecc.).
- **Profilo Personale**: Dati anagrafici, preferenze sportive, sede di appartenenza.
- **I Miei Eventi**: Storico e stato delle partecipazioni, possibilità di annullamento (se consentito).

### 4.2 Backoffice Amministrativo
- **Dashboard**: Vista d'insieme degli eventi e degli iscritti.
- **Gestione Utenti**: Attivazione/disattivazione, assegnazione ruoli, reset password.
- **Gestione Categorie**: Creazione e modifica delle categorie sportive.
- **Gestione Eventi**: Creazione, modifica, chiusura, cancellazione eventi. Gestione storni iscrizioni.
- **Reportistica**: Estrazione dati sui partecipanti e sull'andamento degli eventi.

### 4.3 Backend & Integrazioni
- **API REST**: Architettura scalabile per gestire le comunicazioni tra frontend e database.
- **Pagamenti (Stripe)**: Integrazione sicura per transazioni e rimborsi automatici.
- **Notifiche**: Email transazionali (conferme, avvisi) e Web Push (per PWA).
- **Sicurezza**: Cifratura password, token di sessione, HTTPS obbligatorio.

## 5. Requisiti Non Funzionali
- **Performance**: Caricamento < 3 secondi.
- **Scalabilità**: Supporto per almeno 10.000 utenti attivi simultaneamente.
- **Compatibilità**: Ultime 3 versioni di iOS/Android e browser moderni (Chrome, Firefox, Edge).
- **Privacy**: Conformità GDPR (minimizzazione dati, informativa).

## 6. Architettura Tecnica Proposta
- **Frontend**: Framework reattivo moderno (es. React o Vue) come PWA.
- **Backend**: Node.js (NestJS) o PHP (Laravel).
- **Database**: PostgreSQL.
- **Infrastruttura**: Managed Cloud o Infrastruttura Leonardo.

## 7. Roadmap & Milestone (8 Settimane)
1. **W1**: Kick-off e UX Design.
2. **W2-W3**: Sviluppo Frontend (Lista eventi, profilo).
3. **W4**: Sviluppo Backoffice.
4. **W5**: Integrazione API e Stripe.
5. **W6**: Hardening, sicurezza e migrazione dati.
6. **W7**: UAT (User Acceptance Testing) e Bugfix.
7. **W8**: Training e Go-Live.
