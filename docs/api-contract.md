
# Kontrakt REST API 

Wszystkie endpointy w systemie są udostępniane pod wspólnym prefiksem wersji: **`/api/v1`**.

---

## 1. Identyfikacja zasobów i reprezentacje JSON

Nazwy pól w reprezentacjach JSON stosują konwencję `camelCase`, a znaczniki czasu zapisywane są w formacie **ISO 8601** (UTC).

### 1.1. Zasób: `students` (`/api/v1/students`)
Reprezentuje pojedynczego studenta zarejestrowanego w systemie.
* **Relacje:** Student może być zapisany na wiele kursów za pośrednictwem zasobu `enrollments` (relacja wiele-do-wielu z zasobem `courses`).
* **Atrybuty:** `id` (number), `fullName` (string), `email` (string, unikalny), `city` (string), `fieldOfStudy` (string), `year` (number, 1–5), `active` (boolean), `createdAt` (string, ISO 8601).
* **Przykładowa reprezentacja:**
```json
{
  "id": 2,
  "fullName": "Jan Nowak",
  "email": "jan.nowak@example.com",
  "city": "Lublin",
  "fieldOfStudy": "Informatyka",
  "year": 3,
  "active": true,
  "createdAt": "2026-10-10T10:00:00.000Z"
}

```

### 1.2. Zasób: `courses` (`/api/v1/courses`)

Reprezentuje kurs (przedmiot) dostępny w ofercie dydaktycznej.

* **Relacje:** Na jeden kurs może być zapisanych wielu studentów za pośrednictwem zasobu `enrollments`.
* **Atrybuty:** `id` (number), `name` (string), `ects` (number, 1–30).
* **Przykładowa reprezentacja:**

```json
{
  "id": 1,
  "name": "Aplikacje internetowe",
  "ects": 5
}

```

### 1.3. Zasób: `enrollments` (`/api/v1/enrollments` oraz `/api/v1/students/:id/courses`)

Reprezentuje powiązanie (zapis) studenta na konkretny kurs wraz z ewentualną oceną końcową.

* **Relacje:** Łączy pojedynczy zasób `students` (`studentId`) z pojedynczym zasobem `courses` (`courseId`). Para `(studentId, courseId)` jest unikalna.
* **Atrybuty:** `studentId` (number), `courseId` (number), `grade` (number | null, zakres 2.0–5.0), `enrolledAt` (string, ISO 8601).
* **Przykładowa reprezentacja (zapis):**

```json
{
  "studentId": 2,
  "courseId": 1,
  "grade": 4.5,
  "enrolledAt": "2026-10-12T12:30:00.000Z"
}

```

* **Przykładowa reprezentacja zasobu zagnieżdżonego (`GET /api/v1/students/:id/courses`):**

```json
[
  {
    "id": 2,
    "fullName": "Jan Nowak",
    "courseName": "Aplikacje internetowe",
    "grade": 4.5
  }
]

```

---

## 2. Zasady projektowania adresów URI (Zadanie 6.1 b)

Adresy URI opisują wyłącznie zasoby (rzeczowniki w liczbie mnogiej zapisane małymi literami z myślnikami), natomiast wykonywaną operację określa metoda HTTP.

| Błędny adres | Zidentyfikowany błąd | Poprawna wersja zgodna z REST |
| --- | --- | --- |
| `GET /getAllStudents` | Użycie czasownika (`getAll`) i stylu camelCase w ścieżce zamiast rzeczownika w liczbie mnogiej. | `GET /api/v1/students` |
| `POST /students/create` | Użycie czasownika (`create`) w ścieżce; akcję tworzenia wyraża sama metoda `POST`. | `POST /api/v1/students` |
| `GET /Students/2/Courses/5/Grade` | Wielkie litery w URI, zbyt głębokie zagnieżdżenie (powyżej 1 poziomu) oraz adresowanie pojedynczego atrybutu (`Grade`). | `GET /api/v1/students/2/courses` lub `GET /api/v1/enrollments?studentId=2&courseId=5` |
| `DELETE /deleteStudent?id=2` | Czasownik (`delete`), liczba pojedyncza i przekazywanie identyfikatora zasobu w query stringu zamiast w ścieżce. | `DELETE /api/v1/students/2` |
| `GET /students/lublin` | Umieszczenie parametru filtrowania (`lublin`) jako segmentu ścieżki (sugeruje identyfikator studenta, a nie filtr). | `GET /api/v1/students?city=Lublin` |

---

## 3. Konwencje odpowiedzi, paginacji i obsługi błędów

### 3.1. Struktura odpowiedzi

* **Kolekcje zasobów** zwracane są w jednolitej otoczce zawierającej dane oraz metadane stronicowania:
```json
{
  "items": [],
  "page": 1,
  "limit": 10,
  "total": 42,
  "pages": 5
}

```


* **Pojedynczy zasób** zwracany jest bezpośrednio jako obiekt JSON (bez dodatkowej otoczki typu `data`).
* **Utworzenie zasobu (`201 Created`)** zwraca nowo utworzony obiekt w treści odpowiedzi oraz nagłówek HTTP `Location` wskazujący jego unikalny adres URI (np. `Location: /api/v1/students/2`).
* **Usunięcie zasobu (`204 No Content`)** zwraca pustą treść odpowiedzi.

### 3.2. Obsługa parametrów zapytania (filtrowanie, sortowanie, paginacja)

* **Paginacja:** parametry `page` (domyślnie `1`) oraz `limit` (domyślnie `10`, maksymalnie `50`). Niepoprawne wartości tekstowe (np. `limit=abc`) lub wartości spoza zakresu (np. `page=-1`, `limit=1000`) są automatycznie normalizowane do bezpiecznych granic (`page >= 1`, `1 <= limit <= 50`).
* **Sortowanie:** parametry `sort` (wyłącznie z białej listy dozwolonych pól dla danego zasobu) oraz `order` (`asc` lub `desc`, domyślnie `asc`). Sortowanie jest stabilizowane dodatkowym kluczem `id`.

### 3.3. Format błędów (RFC 9457)

Wszystkie błędy zwracane są z nagłówkiem `Content-Type: application/problem+json` oraz spójną strukturą:

```json
{
  "type": "about:blank",
  "title": "Bad Request",
  "status": 400,
  "detail": "Niepoprawne dane wejściowe.",
  "instance": "/api/v1/students",
  "errors": [
    {
      "field": "email",
      "message": "Niepoprawny adres e-mail"
    }
  ]
}

```

* **Uzasadnienie wyboru kodów `400` i `422`:** Kod `400 Bad Request` stosowany jest dla błędów składniowych żądania (np. uszkodzony JSON) oraz błędów walidacji formalnej pól wejściowych (brak wymaganego pola, zły format e-maila, typ danych). Kod `422 Unprocessable Entity` zarezerwowany jest dla sytuacji, w których dane są poprawne składniowo i typologicznie, ale naruszają reguły biznesowe domeny (np. przekroczenie limitu 30 punktów ECTS przy zapisie studenta na kolejny kurs).

---

## 4. Tabela kontraktu API

### 4.1. Zasób: `students`

| Metoda i endpoint | Operacja | Parametry i treść żądania | Kody odpowiedzi |
| --- | --- | --- | --- |
| `GET /api/v1/students` | Lista studentów z filtrowaniem, sortowaniem i paginacją | Query: `city`, `fieldOfStudy`, `sort` (`fullName`, `city`, `year`, `createdAt`), `order` (`asc`, `desc`), `page`, `limit` | `200`, `400` |
| `GET /api/v1/students/:id` | Szczegóły pojedynczego studenta | Param: `id` (liczba całkowita $\ge 1$) | `200`, `400`, `404` |
| `POST /api/v1/students` | Utworzenie nowego studenta | Body: `{ fullName, email, city, fieldOfStudy, year, active? }` | `201`, `400`, `409` |
| `PUT /api/v1/students/:id` | Całkowite zastąpienie danych studenta | Param: `id`; Body: `{ fullName, email, city, fieldOfStudy, year, active }` | `200`, `400`, `404`, `409` |
| `PATCH /api/v1/students/:id` | Częściowa aktualizacja studenta (np. zmiana `active`) | Param: `id`; Body: dowolny podzbiór pól studenta (min. 1 dozwolone pole) | `200`, `400`, `404`, `409` |
| `DELETE /api/v1/students/:id` | Usunięcie studenta wraz z jego zapisami | Param: `id` | `204`, `400`, `404` |
| `GET /api/v1/students/:id/courses` | Pobranie listy kursów i ocen wskazanego studenta | Param: `id` | `200`, `400`, `404` |

### 4.2. Zasób: `courses`

| Metoda i endpoint | Operacja | Parametry i treść żądania | Kody odpowiedzi |
| --- | --- | --- | --- |
| `GET /api/v1/courses` | Lista kursów z sortowaniem i paginacją | Query: `sort` (`name`, `ects`), `order` (`asc`, `desc`), `page`, `limit` | `200`, `400` |
| `GET /api/v1/courses/:id` | Szczegóły pojedynczego kursu | Param: `id` (liczba całkowita $\ge 1$) | `200`, `400`, `404` |
| `POST /api/v1/courses` | Utworzenie nowego kursu | Body: `{ name, ects }` | `201`, `400` |
| `PUT /api/v1/courses/:id` | Całkowite zastąpienie danych kursu | Param: `id`; Body: `{ name, ects }` | `200`, `400`, `404` |
| `PATCH /api/v1/courses/:id` | Częściowa aktualizacja danych kursu | Param: `id`; Body: `{ name?, ects? }` (min. 1 dozwolone pole) | `200`, `400`, `404` |
| `DELETE /api/v1/courses/:id` | Usunięcie kursu | Param: `id` | `204`, `400`, `404` |

### 4.3. Zasób: `enrollments`

| Metoda i endpoint | Operacja | Parametry i treść żądania | Kody odpowiedzi |
| --- | --- | --- | --- |
| `GET /api/v1/enrollments` | Lista wszystkich zapisów z filtrowaniem i paginacją | Query: `studentId`, `courseId`, `page`, `limit` | `200`, `400` |
| `POST /api/v1/enrollments` | Zapisanie studenta na kurs (operacja transakcyjna z audytem) | Body: `{ studentId, courseId, grade? }` | `201`, `400`, `404`, `409`, `422` |
| `PATCH /api/v1/enrollments/:studentId/:courseId` | Wystawienie lub aktualizacja oceny z kursu | Params: `studentId`, `courseId`; Body: `{ grade }` | `200`, `400`, `404` |
| `DELETE /api/v1/enrollments/:studentId/:courseId` | Wypisanie studenta z kursu | Params: `studentId`, `courseId` | `204`, `400`, `404` |

```

```