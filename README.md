# Playfinity — gałąź testowa 3.12.0

To kandydat aktualizacji technicznej, nie wersja produkcyjna. Główna gałąź main nadal udostępnia 3.11.1. Ten branch zachowuje źródłowy index.html 3.11.1 i buduje wariant 3.12.0 do odrębnego katalogu; nie należy kopiować samego pliku split index.html bez jego zasobów.

## Budowanie

Wymagania: Python 3 oraz Node.js 22.
```sh
python tools/build_312.py index.html dist --split
python tests/smoke_312.py dist index.html
```
- dist/Playfinity_3.12.0.html: samodzielny podgląd HTML (nie instalowalna PWA).
- dist/index.html, games/, assets/, assets-manifest.json, sw.js, manifest.json i oryginalne ikony: paczka hostowana. Otwierać przez serwer HTTP, nie bezpośrednio z dysku.
- Workflow testowy sprawdza składnię i logikę oraz publikuje artefakt do pobrania. Nie wdraża Pages.

## Zgodność i publikacja

Klucze zapisów i zasoby Achima pozostają niezmienione. API v6 dodaje Block Blast 1:1 z zakończonych partii, przy v5 Block Blast pozostaje lokalny. Nowe zasoby mają hashe SHA-256 i muszą być dostępne przed zatwierdzeniem aktualizacji PWA. Przy kolejnych wydaniach trzeba aktualizować SW i zachować zasoby poprzedniej wersji na czas migracji.
Przed publikacją: wykonaj zewnętrzną kopię SQLite Railway (plan nie udostępnia natywnych backupów), sprawdź migrację API v6 na kopii, testuj gry na Androidzie, iOS i komputerze, synchronizację w dwóch klientach, aktualizację offline i przywracanie zapisów. Nie uruchamiaj produkcyjnego wdrożenia Railway ani Pages bez tych testów. Wyniki offline nadal pochodzą z klienta i wymagają osobnego systemu uczciwości rozgrywki.
