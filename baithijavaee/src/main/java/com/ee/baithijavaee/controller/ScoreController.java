package com.ee.baithijavaee.controller;

import com.ee.baithijavaee.model.Score;
import com.ee.baithijavaee.model.Student;
import com.ee.baithijavaee.model.Subject;
import com.ee.baithijavaee.repository.ScoreRepository;
import com.ee.baithijavaee.repository.StudentRepository;
import com.ee.baithijavaee.repository.SubjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/scores")
public class ScoreController {

    @Autowired
    private ScoreRepository scoreRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @GetMapping
    public List<Score> getAllScores() {
        return scoreRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> createScore(@RequestBody Map<String, Object> payload) {
        try {
            Long studentId = Long.valueOf(payload.get("studentId").toString());
            Long subjectId = Long.valueOf(payload.get("subjectId").toString());
            double score1 = Double.parseDouble(payload.get("score1").toString());
            double score2 = Double.parseDouble(payload.get("score2").toString());

            Student student = studentRepository.findById(studentId).orElse(null);
            Subject subject = subjectRepository.findById(subjectId).orElse(null);

            if (student == null || subject == null) {
                return ResponseEntity.status(404).body("Student or Subject not found");
            }

            Score score = Score.builder()
                    .student(student)
                    .subject(subject)
                    .score1(score1)
                    .score2(score2)
                    .build();
            return ResponseEntity.ok(scoreRepository.save(score));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Invalid payload: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateScore(@PathVariable Long id, @RequestBody Map<String, Object> payload) {
        try {
            Long studentId = Long.valueOf(payload.get("studentId").toString());
            Long subjectId = Long.valueOf(payload.get("subjectId").toString());
            double score1 = Double.parseDouble(payload.get("score1").toString());
            double score2 = Double.parseDouble(payload.get("score2").toString());

            Student student = studentRepository.findById(studentId).orElse(null);
            Subject subject = subjectRepository.findById(subjectId).orElse(null);

            if (student == null || subject == null) {
                return ResponseEntity.status(404).body("Student or Subject not found");
            }

            return scoreRepository.findById(id)
                    .map(score -> {
                        score.setStudent(student);
                        score.setSubject(subject);
                        score.setScore1(score1);
                        score.setScore2(score2);
                        return ResponseEntity.ok(scoreRepository.save(score));
                    })
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Invalid payload: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteScore(@PathVariable Long id) {
        return scoreRepository.findById(id)
                .map(score -> {
                    scoreRepository.delete(score);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
