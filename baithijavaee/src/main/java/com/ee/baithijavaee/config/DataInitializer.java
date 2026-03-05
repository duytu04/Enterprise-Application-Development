package com.ee.baithijavaee.config;

import com.ee.baithijavaee.model.Score;
import com.ee.baithijavaee.model.Student;
import com.ee.baithijavaee.model.Subject;
import com.ee.baithijavaee.repository.ScoreRepository;
import com.ee.baithijavaee.repository.StudentRepository;
import com.ee.baithijavaee.repository.SubjectRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initData(
            StudentRepository studentRepository,
            SubjectRepository subjectRepository,
            ScoreRepository scoreRepository) {
        return args -> {
            if (studentRepository.count() == 0) {
                Student s1 = Student.builder().code("2007A1").fullName("Nguyen Van A").address("Hà Nội").build();
                Student s2 = Student.builder().code("2007A2").fullName("Tran Thi B").address("TP.HCM").build();
                studentRepository.saveAll(List.of(s1, s2));

                Subject sub1 = Subject.builder().code("JAVA").name("Java Programming").credit(3).build();
                Subject sub2 = Subject.builder().code("SQL").name("Database Management").credit(2).build();
                subjectRepository.saveAll(List.of(sub1, sub2));

                Score sc1 = Score.builder().student(s1).subject(sub1).score1(8.5).score2(7.0).build();
                Score sc2 = Score.builder().student(s1).subject(sub2).score1(6.0).score2(9.0).build();
                Score sc3 = Score.builder().student(s2).subject(sub1).score1(4.5).score2(5.5).build();
                scoreRepository.saveAll(List.of(sc1, sc2, sc3));

                System.out.println("Sample data initialized!");
            }
        };
    }
}
