# Ralph Loop - Autonomous Development Framework

Ralph Loop è configurato per questo progetto e pronto all'uso!

## Come Funziona

Ralph esegue iterazioni automatiche dove ogni iterazione:
1. Legge il `prd.json` per trovare la user story con priorità più alta non completata
2. Implementa quella singola user story
3. Esegue quality checks (typecheck, tests)
4. Fa commit delle modifiche
5. Aggiorna il `prd.json` marcando la story come completata
6. Registra il progresso in `progress.txt`
7. Ripete fino al completamento di tutte le stories

## Prerequisiti Verificati

- ✅ Git repository inizializzato
- ✅ jq installato per parsing JSON
- ✅ Claude Code configurato
- ✅ prd.json creato con 12 user stories
- ✅ AGENTS.md con convenzioni del progetto

## Esecuzione

### Modalità Standard (raccomandato per testing iniziale)
```bash
# Dalla root del progetto
cd scripts/ralph

# Esegui una singola iterazione per testare
./ralph.sh --tool claude 1

# Esegui 5 iterazioni
./ralph.sh --tool claude 5

# Esegui fino a completamento (max 10 iterazioni)
./ralph.sh --tool claude
```

### Modalità Background (per sviluppo continuo)
```bash
# Esegui in background e monitora l'output
nohup ./ralph.sh --tool claude 10 > ralph_output.log 2>&1 &

# Monitora il progresso
tail -f progress.txt
```

## User Stories Pianificate

Il `prd.json` contiene 12 user stories prioritizzate:

**Iteration 5-6: User Profile & My Bookings**
- US-005: User Profile Page - View
- US-006: User Profile - Edit
- US-007: My Bookings List
- US-008: Booking Details & Cancellation

**Iteration 7-8: Event Registration**
- US-009: Event Selection & Browsing
- US-010: Booking Form
- US-011: Stripe Payment - Frontend
- US-012: Stripe Payment - Backend

**Iteration 9-11: Admin Dashboard**
- US-013: Admin Dashboard Layout
- US-014: Admin - Manage Users
- US-015: Admin - Manage Events

**Iteration 12: PWA**
- US-016: PWA Configuration

## Monitoraggio Progresso

### Durante l'esecuzione
```bash
# Visualizza lo stato delle user stories
jq '.userStories[] | select(.passes == false) | {id, title, priority}' prd.json

# Conta quante stories sono completate
jq '[.userStories[] | select(.passes == true)] | length' prd.json

# Leggi l'ultimo progresso
tail -20 progress.txt
```

### Dopo ogni iterazione
- Controlla `progress.txt` per i dettagli di cosa è stato implementato
- Verifica i commit in Git: `git log --oneline`
- Testa manualmente le funzionalità implementate

## Struttura Files

```
scripts/ralph/
├── ralph.sh          # Script principale bash
├── CLAUDE.md         # Istruzioni per Claude Code
├── prd.json          # User stories strutturate
├── progress.txt      # Log delle iterazioni
└── README.md         # Questa guida
```

## Quality Checks

Ogni iterazione esegue:
- TypeScript type checking su backend e frontend
- Build verification
- Test automatici (quando disponibili)

Se i check falliscono, l'iterazione non fa commit e passa alla successiva.

## Stop Condition

Ralph si ferma quando:
- Tutte le user stories hanno `passes: true`
- Viene raggiunto il numero massimo di iterazioni
- Il commit message contiene `<promise>COMPLETE</promise>`

## Tips per Successo

1. **Prima iterazione manuale**: Prima di lanciare Ralph, considera eseguire la prima user story manualmente per verificare che tutto funzioni
2. **Iterations piccole**: Le user stories sono già dimensionate per una singola iterazione
3. **Monitora regolarmente**: Controlla `progress.txt` dopo ogni iterazione
4. **Testing manuale**: Ralph registra quando il testing browser è necessario
5. **Environment Variables**: Assicurati che le variabili d'ambiente siano configurate prima di lanciare Ralph (es. STRIPE keys)

## Troubleshooting

**Se Ralph si blocca:**
```bash
# Controlla l'ultimo errore
tail -50 progress.txt

# Verifica lo stato Git
git status

# Controlla quale story sta processando
jq '.userStories[] | select(.passes == false) | {id, title, priority}' prd.json | head -20
```

**Reset di una story:**
Se una story è marcata come completata ma non funziona, puoi riaprirla:
```bash
# Esempio per riaprire US-005
jq '(.userStories[] | select(.id == "US-005") | .passes) = false' prd.json > prd.json.tmp && mv prd.json.tmp prd.json
```

## Next Steps

1. Esegui una singola iterazione di test: `./ralph.sh --tool claude 1`
2. Verifica che US-005 (User Profile Page) venga implementata
3. Testa manualmente la funzionalità nel browser
4. Se tutto ok, lancia iterazioni multiple: `./ralph.sh --tool claude 5`

Buon sviluppo autonomo! 🚀
