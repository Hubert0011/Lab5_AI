USE lab5;

INSERT INTO students (full_name, email, city, field_of_study, year, active) VALUES
  ('Anna Kowalska', 'anna.kowalska@example.com', 'Lublin', 'Elektrotechnika', 3, TRUE),
  ('Jan Nowak', 'jan.nowak@example.com', 'Lublin', 'Informatyka', 2, TRUE),
  ('Katarzyna Wiśniewska', 'katarzyna.wisniewska@example.com', 'Kraków', 'Informatyka', 1, TRUE),
  ('Piotr Zieliński', 'piotr.zielinski@example.com', 'Lublin', 'Informatyka', 3, TRUE),
  ('Tomasz Lis', 'tomasz.lis@example.com', 'Warszawa', 'Informatyka', 4, FALSE);

INSERT INTO courses (name, ects) VALUES
  ('Aplikacje internetowe', 5),
  ('Bazy danych', 6),
  ('Interakcja człowiek-komputer', 4),
  ('Programowanie obiektowe', 6),
  ('Systemy operacyjne', 5),
  ('Sieci komputerowe', 6);

INSERT INTO enrollments (student_id, course_id, grade) VALUES
  (1, 1, 4.5),
  (1, 2, 5.0),
  (2, 1, 4.0),
  (2, 2, 3.5),
  (2, 3, 5.0),
  (3, 1, NULL),
  (4, 2, 4.5),
  (4, 4, 4.0);