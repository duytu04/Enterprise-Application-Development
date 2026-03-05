package com.ee.baithijavaee.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "scores")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Score {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    private double score1;
    private double score2;

    @Transient
    public double getGradeValue() {
        return Math.round((0.3 * score1 + 0.7 * score2) * 100.0) / 100.0;
    }

    @Transient
    public String getGradeLetter() {
        double val = getGradeValue();
        if (val >= 8.0)
            return "A";
        if (val >= 6.0)
            return "B";
        if (val >= 4.0)
            return "D";
        return "F";
    }
}
