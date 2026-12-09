-- Studenci wraz z ich kursami i ocenami
SELECT s.full_name, c.name AS course_name, c.ects, e.grade
FROM enrollments e
JOIN students s ON s.id = e.student_id
JOIN courses c ON c.id = e.course_id
ORDER BY s.full_name, c.name;

-- Wszystkie kursy wraz z liczbą zapisów i średnią ocen 
SELECT c.id, c.name AS course_name, COUNT(e.student_id) AS students_count, ROUND(AVG(e.grade), 2) AS avg_grade
FROM courses c
LEFT JOIN enrollments e ON e.course_id = c.id
GROUP BY c.id, c.name
ORDER BY students_count DESC;

-- Kursy z więcej niż 1 zapisanym studentem 
SELECT c.name AS course_name, COUNT(e.student_id) AS students_count
FROM courses c
JOIN enrollments e ON e.course_id = c.id
GROUP BY c.id, c.name
HAVING COUNT(e.student_id) > 1;