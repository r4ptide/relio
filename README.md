# Relio

Mapa relacji w grupie. Każda osoba ocenia swoje relacje z innymi, administrator widzi wszystko.

## Role
- **Administrator** (właściciel socjogramu): dodaje osoby i foldery, widzi opinie wszystkich o wszystkich, może je edytować.
- **Uczestnik** (ktoś, kto dołączył kodem): widzi osoby, wybiera „Kim jesteś?” i określa tylko własne opinie. Nie widzi opinii innych.

Mapa pokazuje jedną prostą linię na parę osób. Kolor przy każdej osobie to to, co ona myśli o drugiej.

## 1. Firebase (raz)
1. https://console.firebase.google.com → dodaj projekt.
2. **Authentication → Google → Włącz**.
3. **Firestore Database → Utwórz bazę**.
4. **Ustawienia projektu → Twoje aplikacje → Web** → skopiuj `firebaseConfig` do `js/firebase-config.js`.
5. Reguły bazy są w pliku `firestore.rules`. Wdrożenie: patrz niżej, albo wklej je w konsoli (Firestore → Reguły → Opublikuj).

## 2. Uruchomienie lokalne
    python -m http.server 8000
Wejdź na http://localhost:8000 (logowanie Google nie działa po dwukliku w plik).

## 3. GitHub
    git init -b main
    git add .
    git commit -m "Relio"
    git remote add origin https://github.com/TWOJ_LOGIN/relio.git
    git push -u origin main

## 4. Wdrożenie na Firebase Hosting
    npm install -g firebase-tools
    firebase login
    firebase use --add        # wybierz projekt
    firebase deploy           # strona + reguły bazy
Adres `https://TWOJ-PROJEKT.web.app` jest automatycznie dozwoloną domeną logowania. Własną domenę dodaj w
**Authentication → Ustawienia → Autoryzowane domeny**.

## Struktura danych
- `kody/{KOD}` → `{sid, owner}` (kod można zmienić na własny, 6 liter A–Z)
- `socjogramy/{sid}` → osoby i foldery (zapisuje tylko administrator)
- `socjogramy/{sid}/opinie/p{id}` → opinie osoby `{id}` (czyta i zapisuje ona oraz administrator)
- `socjogramy/{sid}/czlonkowie/p{id}` → które konto Google jest którą osobą
