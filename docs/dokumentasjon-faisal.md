Dokumentasjon – Faisals oppgaver (sprint 30.11–4.12)
Oppgave 2: Sikker innlogging (5 poeng)
Brukerhistorie:
Som ansatt vil jeg at innloggingen er trygg, så ingen andre kan komme inn på kontoen min. Siden appen er en prototype, sikrer vi det som går an uten ekte server, og skriver ned hva som må til i en ekte løsning.
Kobling til sprintspørsmålet:
Innloggingen skal gjøre det tydelig at brukeren må oppgi riktige innloggingsopplysninger før vedkommende får gå videre i appen. Prototypen skal også håndtere utlogging på en forutsigbar måte.
Hva som er endret
Fil	Endring	Hvorfor
src/state/AppContext.tsx	Rettet logout, slik at loggedIn settes til false. Brukeren sendes til innloggingsskjermen.	Brukeren skal faktisk logges ut og ikke forbli registrert som innlogget.
src/screens/Onboarding.tsx	Lagt til kontroll av demoe-post og demopassord før brukeren sendes videre til SMS.	Appen skal avvise feil innloggingsopplysninger.
Demoinnlogging
Følgende opplysninger brukes i prototypen:
•	E-post: ola.nordmann@byggmester.no
•	Passord: demo-passord
Innloggingen kontrollerer både e-post og passord. Feil opplysninger gir feilmeldingen «Feil e-postadresse eller passord», og brukeren sendes ikke videre.
SMS og passnøkkel
SMS-flyten er beholdt slik den var:
•	SMS-koden fylles automatisk inn etter omtrent 4,5 sekunder.
•	Koden vises i et varsel.
•	Demokoden er definert i src/data/jobs.ts som SMS_CODE.
•	Passnøkkel/Face ID er simulert i prototypen.
Dette er demonstrasjonsfunksjonalitet og ikke ekte tofaktorautentisering eller en faktisk passnøkkel.
Lagring og sikkerhetsbegrensninger
Innloggingsstatus lagres i nettleserens localStorage under nøkkelen onedev-feltapp-v1.
Kjente begrensninger:
•	Demopassordet ligger i frontend-koden og kan undersøkes av brukere.
•	Innloggingsstatus i localStorage kan leses og endres gjennom nettleserens DevTools.
•	SMS-koden ligger i frontend-koden og er ikke sendt via en ekte SMS-tjeneste.
•	Passnøkkelfunksjonen er simulert.
•	Det finnes ingen backend som verifiserer identitet eller håndhever tilgang.
Endringene forbedrer prototypens demoflyt, men gir ikke produksjonssikker autentisering.
Hva som kreves i en ekte løsning
En produksjonsløsning må blant annet ha:
•	Backend-basert autentisering eller en etablert identitetsleverandør.
•	Sikker håndtering av passord, uten å lagre passord i klartekst.
•	Sikker sesjonshåndtering.
•	MFA eller ekte WebAuthn-passnøkler.
•	Serverbasert tilgangskontroll og autorisering.
•	HTTPS, beskyttelse mot relevante angrep og logging av mistenkelige innloggingsforsøk.
Slik testes oppgaven
1.	Start appen med npm.cmd run dev.
2.	Åpne http://localhost:5173.
3.	Skriv inn riktig demoe-post, men feil passord.
4.	Kontroller at feilmeldingen vises og at brukeren ikke kommer videre.
5.	Skriv inn riktig demoe-post og demo-passord.
6.	Kontroller at brukeren kommer til SMS-skjermen.
7.	Vent omtrent 4,5 sekunder og kontroller at SMS-koden fylles inn automatisk.
8.	Bekreft SMS-koden og gå videre gjennom passnøkkel og personvern.
9.	Gå til Meg og trykk Logg ut.
10.	Oppdater siden med F5. Kontroller at brukeren fortsatt er utlogget.
Testresultater
•	Feil passord: Bestått – innloggingen avvises.
•	Riktig demopassord: Bestått – brukeren kommer til SMS.
•	Automatisk SMS-kode: Bestått – beholdt eksisterende demofunksjonalitet.
•	Utlogging: Bestått – loggedIn settes til false.
•	Oppdatering etter utlogging: Bestått – brukeren forblir utlogget.
Åpne punkter
•	Innloggingen må erstattes med ekte serverbasert autentisering når backend er tilgjengelig.
•	SMS- og passnøkkelfunksjonene må kobles til ekte tjenester før produksjonsbruk.
•	localStorage skal ikke brukes som bevis på autentisert identitet i en ekte løsning.

